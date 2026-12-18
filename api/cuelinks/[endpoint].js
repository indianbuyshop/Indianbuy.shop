const CUELINKS_BASE_URL = 'https://www.cuelinks.com/api/v2';
const ALLOWED_ENDPOINTS = new Set(['campaigns', 'offers']);
const CATEGORY_ID_ALIASES = { 23: 7 };
const CANONICAL_CATEGORY_NAMES = { 7: 'Food & Grocery' };
const MIN_WORKING_INDIA_ITEMS = 2;

async function fetchJsonPage(apiKey, endpoint, page) {
  const url = `${CUELINKS_BASE_URL}/${endpoint}.json?page=${page}&per_page=100`;
  const upstream = await fetch(url, {
    method: 'GET',
    headers: {
      Authorization: `Token token="${apiKey}"`,
      Accept: 'application/json',
    },
  });
  if (!upstream.ok) return null;
  const raw = (await upstream.text()).trim();
  if (!raw) return endpoint === 'campaigns' ? { campaigns: [] } : { offers: [], total_count: 0 };
  try {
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

  const names = new Map();
  const campIdsByCat = new Map();
  const indiaCampIdsByCat = new Map();
  const offerIdsByCat = new Map();
  const couponOfferIdsByCat = new Map();
  let okPages = 0;

  for (let start = 1; start <= 25; start += 5) {
    const pages = [start, start + 1, start + 2, start + 3, start + 4].filter((p) => p <= 25);
    const results = await Promise.all(pages.map((p) => fetchJsonPage(apiKey, 'campaigns', p)));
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
          c.countries.some((co) => Number(co?.id) === 252 || String(co?.iso || '').toUpperCase() === 'IN');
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

  for (let start = 1; start <= 20; start += 5) {
    const pages = [start, start + 1, start + 2, start + 3, start + 4].filter((p) => p <= 20);
    const results = await Promise.all(pages.map((p) => fetchJsonPage(apiKey, 'offers', p)));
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
  const endpointParam = Array.isArray(req.query.endpoint)
    ? req.query.endpoint[0]
    : req.query.endpoint || '';
  const endpoint = String(endpointParam).replace(/\.json$/, '');

  const apiKey = process.env.CUELINKS_API_KEY || '';

  if (endpoint === 'status') {
    res.status(200).json({
      configured: Boolean(apiKey),
      source: apiKey ? 'server' : 'none',
    });
    return;
  }

  if (endpoint === 'categories') {
    try {
      await handleCategories(apiKey, res);
    } catch (err) {
      res.status(502).json({
        error: 'Failed to load live categories',
        details: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (!ALLOWED_ENDPOINTS.has(endpoint)) {
    res.status(404).json({ error: 'Unsupported Cuelinks endpoint' });
    return;
  }

  if (!apiKey) {
    res.status(503).json({ error: 'CUELINKS_API_KEY is not configured on the server.' });
    return;
  }

  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(req.query)) {
    if (key === 'endpoint') continue;
    if (Array.isArray(value)) {
      value.forEach((v) => params.append(key, String(v)));
    } else if (value !== undefined) {
      params.set(key, String(value));
    }
  }

  const queryStr = params.toString();
  const upstreamUrl = `${CUELINKS_BASE_URL}/${endpoint}.json${queryStr ? `?${queryStr}` : ''}`;

  try {
    const upstream = await fetch(upstreamUrl, {
      method: 'GET',
      headers: {
        Authorization: `Token token="${apiKey}"`,
        Accept: 'application/json',
      },
    });

    const rawText = (await upstream.text()).trim();
    if (!rawText) {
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

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(upstream.status).send(rawText);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to reach Cuelinks API',
      details: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
