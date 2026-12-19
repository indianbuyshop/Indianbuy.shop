const CUELINKS_BASE_URL = 'https://www.cuelinks.com/api/v2';
const ALLOWED_ENDPOINTS = new Set(['campaigns', 'offers']);
const CATEGORY_ID_ALIASES = { 23: 7 };
const CANONICAL_CATEGORY_NAMES = { 7: 'Food & Grocery' };
const MIN_WORKING_INDIA_ITEMS = 2;
const CATEGORY_SCAN_DEADLINE_MS = 7500;
const UPSTREAM_TIMEOUT_MS = 8000;

function getCuelinksApiKey() {
  for (const name of ['CUELINKS_API_KEY', 'CUELINKSAPIKEY', 'CUELINKS_KEY']) {
    const raw = (process.env[name] || '')
      .trim()
      .replace(/^(['"])(.*)\1$/, '$2')
      .trim();
    if (raw) return raw;
  }
  return '';
}

function getAllQueryParams(req) {
  const merged = new URLSearchParams();

  // Read original URL query string first
  if (req?.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      for (const [k, v] of parsed.searchParams.entries()) {
        merged.append(k, v);
      }
    } catch {
      // Ignore malformed req.url
    }
  }

  // Merge Vercel req.query entries without duplicating identical key/value pairs
  if (req?.query && typeof req.query === 'object') {
    for (const [key, value] of Object.entries(req.query)) {
      if (value === undefined || value === null) continue;
      if (Array.isArray(value)) {
        for (const v of value) {
          const sv = String(v);
          if (!merged.getAll(key).includes(sv)) merged.append(key, sv);
        }
      } else {
        const sv = String(value);
        if (!merged.has(key)) merged.set(key, sv);
      }
    }
  }

  return merged;
}

function resolveEndpoint(req, queryParams) {
  const qEndpoint = queryParams.get('endpoint') || '';
  if (qEndpoint) {
    return qEndpoint.replace(/\.json$/i, '').toLowerCase();
  }
  try {
    const pathname = new URL(req?.url || '', 'http://localhost').pathname;
    const match = pathname.match(/^\/api\/cuelinks\/([^/]+)/i);
    return match ? match[1].replace(/\.json$/i, '').toLowerCase() : '';
  } catch {
    return '';
  }
}

async function fetchWithTimeout(url, options = {}, timeoutMs = UPSTREAM_TIMEOUT_MS) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJsonPage(apiKey, endpoint, page, timeoutMs = 4000) {
  const url = `${CUELINKS_BASE_URL}/${endpoint}.json?page=${page}&per_page=100`;
  try {
    const upstream = await fetchWithTimeout(
      url,
      {
        method: 'GET',
        headers: {
          Authorization: `Token token="${apiKey}"`,
          Accept: 'application/json',
        },
      },
      timeoutMs
    );
    if (!upstream.ok) return null;
    const raw = (await upstream.text()).trim();
    if (!raw) return endpoint === 'campaigns' ? { campaigns: [] } : { offers: [], total_count: 0 };
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

async function handleCategories(apiKey, res) {
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({ categories: [], synced: false, syncedAt: null, totalCategories: 0 });
    return;
  }

  const deadline = Date.now() + CATEGORY_SCAN_DEADLINE_MS;
  const names = new Map();
  const campIdsByCat = new Map();
  const indiaCampIdsByCat = new Map();
  const offerIdsByCat = new Map();
  const couponOfferIdsByCat = new Map();
  let okPages = 0;

  for (let start = 1; start <= 24; start += 4) {
    const remaining = deadline - Date.now();
    if (remaining < 900) break;
    const pages = [start, start + 1, start + 2, start + 3].filter((p) => p <= 24);
    const results = await Promise.all(
      pages.map((p) => fetchJsonPage(apiKey, 'campaigns', p, Math.min(3500, remaining)))
    );
    let done = false;
    for (const parsed of results) {
      if (!parsed) {
        done = true;
        break;
      }
      okPages += 1;
      const list = Array.isArray(parsed.campaigns) ? parsed.campaigns : [];
      for (const c of list) {
        const campId = Number(c?.id);
        const isIndia =
          Array.isArray(c?.countries) &&
          c.countries.some(
            (co) => Number(co?.id) === 252 || String(co?.iso || '').toUpperCase() === 'IN'
          );
        if (!Array.isArray(c?.categories)) continue;
        for (const cat of c.categories) {
          const rawId = Number(cat?.id);
          const name = String(cat?.name || '').trim().slice(0, 80);
          if (!Number.isFinite(rawId) || !name) continue;
          const catId = CATEGORY_ID_ALIASES[rawId] ?? rawId;
          if (CANONICAL_CATEGORY_NAMES[catId]) names.set(catId, CANONICAL_CATEGORY_NAMES[catId]);
          else if (rawId === catId || !names.has(catId)) names.set(catId, name);
          if (Number.isFinite(campId)) {
            if (!campIdsByCat.has(catId)) campIdsByCat.set(catId, new Set());
            campIdsByCat.get(catId).add(campId);
            if (isIndia) {
              if (!indiaCampIdsByCat.has(catId)) indiaCampIdsByCat.set(catId, new Set());
              indiaCampIdsByCat.get(catId).add(campId);
            }
          }
        }
      }
      if (list.length < 100) {
        done = true;
        break;
      }
    }
    if (done) break;
  }

  for (let start = 1; start <= 16; start += 4) {
    const remaining = deadline - Date.now();
    if (remaining < 900) break;
    const pages = [start, start + 1, start + 2, start + 3].filter((p) => p <= 16);
    const results = await Promise.all(
      pages.map((p) => fetchJsonPage(apiKey, 'offers', p, Math.min(3500, remaining)))
    );
    let done = false;
    for (let i = 0; i < results.length; i++) {
      const parsed = results[i];
      if (!parsed) {
        done = true;
        break;
      }
      okPages += 1;
      const list = Array.isArray(parsed.offers) ? parsed.offers : [];
      const totalCount = typeof parsed.total_count === 'number' ? parsed.total_count : 0;
      for (const o of list) {
        const offerId = Number(o?.id);
        const hasCoupon = Boolean(o?.coupon_code && String(o.coupon_code).trim());
        if (!o?.categories || typeof o.categories !== 'object') continue;
        for (const [rawKey, rawName] of Object.entries(o.categories)) {
          const rawId = Number(rawKey);
          const name = String(rawName || '').trim().slice(0, 80);
          if (!Number.isFinite(rawId) || !name) continue;
          const catId = CATEGORY_ID_ALIASES[rawId] ?? rawId;
          if (CANONICAL_CATEGORY_NAMES[catId]) names.set(catId, CANONICAL_CATEGORY_NAMES[catId]);
          else if (!names.has(catId)) names.set(catId, name);
          if (Number.isFinite(offerId)) {
            if (!offerIdsByCat.has(catId)) offerIdsByCat.set(catId, new Set());
            offerIdsByCat.get(catId).add(offerId);
            if (hasCoupon) {
              if (!couponOfferIdsByCat.has(catId)) couponOfferIdsByCat.set(catId, new Set());
              couponOfferIdsByCat.get(catId).add(offerId);
            }
          }
        }
      }
      if (list.length < 100 || (totalCount > 0 && pages[i] * 100 >= totalCount)) {
        done = true;
        break;
      }
    }
    if (done) break;
  }

  const categories = Array.from(names.entries())
    .map(([id, name]) => {
      const campaignsCount = campIdsByCat.get(id)?.size ?? 0;
      const indiaCampaignsCount = indiaCampIdsByCat.get(id)?.size ?? 0;
      const offersCount = offerIdsByCat.get(id)?.size ?? 0;
      const couponsCount = couponOfferIdsByCat.get(id)?.size ?? 0;
      const indiaWorkingCount = indiaCampaignsCount + offersCount;
      return {
        id,
        name,
        campaignsCount,
        indiaCampaignsCount,
        offersCount,
        couponsCount,
        indiaWorkingCount,
        totalCount: campaignsCount + offersCount,
      };
    })
    .filter((item) => item.indiaWorkingCount >= MIN_WORKING_INDIA_ITEMS)
    .sort((a, b) => b.indiaWorkingCount - a.indiaWorkingCount || a.name.localeCompare(b.name));

  const synced = okPages > 0 && categories.length > 0;
  res.setHeader('Cache-Control', synced ? 's-maxage=1800, stale-while-revalidate=3600' : 'no-store');
  res.status(200).json({
    categories,
    synced,
    syncedAt: synced ? new Date().toISOString() : null,
    totalCategories: categories.length,
  });
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  const queryParams = getAllQueryParams(req);
  const endpoint = resolveEndpoint(req, queryParams);
  const apiKey = getCuelinksApiKey();

  if (endpoint === 'status') {
    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json({
      configured: Boolean(apiKey),
      source: apiKey ? 'server' : 'none',
      runtime: 'vercel',
    });
    return;
  }

  if (endpoint === 'item') {
    const kind = (queryParams.get('type') || '').toLowerCase();
    const rawId = queryParams.get('id') || '';
    res.setHeader('Cache-Control', 'no-store');
    if ((kind !== 'brand' && kind !== 'deal') || !/^\d{1,12}$/.test(rawId)) {
      res.status(400).json({ error: 'Invalid catalog item request' });
      return;
    }
    res.status(404).json({ error: 'Product not cached in serverless edge' });
    return;
  }

  if (endpoint === 'categories') {
    try {
      await handleCategories(apiKey, res);
    } catch (err) {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        error: 'Failed to load live categories',
        details: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(404).json({ error: 'Unsupported Cuelinks endpoint' });
    return;
  }

  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'CUELINKS_API_KEY is not configured on the server.' });
    return;
  }

  queryParams.delete('endpoint');
  const queryStr = queryParams.toString();
  const upstreamUrl = `${CUELINKS_BASE_URL}/${endpoint}.json${queryStr ? `?${queryStr}` : ''}`;

  try {
    const upstream = await fetchWithTimeout(upstreamUrl, {
      method: 'GET',
      headers: {
        Authorization: `Token token="${apiKey}"`,
        Accept: 'application/json',
      },
    });

    const rawText = (await upstream.text()).trim();
    if (!rawText || upstream.status === 204) {
      res.setHeader('Cache-Control', 'no-store');
      if (endpoint === 'campaigns') {
        res.status(200).json({ campaigns: [] });
        return;
      }
      if (endpoint === 'offers') {
        res.status(200).json({ offers: [], total_count: 0 });
        return;
      }
      res.status(upstream.status).json({ error: 'Empty response from Cuelinks API' });
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      res.setHeader('Cache-Control', 'no-store');
      res.status(502).json({
        error: `Upstream API returned non-JSON response (HTTP ${upstream.status}).`,
      });
      return;
    }

    res.setHeader(
      'Cache-Control',
      upstream.ok ? 's-maxage=300, stale-while-revalidate=600' : 'no-store'
    );
    res.status(upstream.status).json(parsed);
  } catch (err) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(502).json({
      error: 'Failed to reach Cuelinks API',
      details: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
