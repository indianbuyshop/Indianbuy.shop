import crypto from 'crypto';

const CUELINKS_BASE_URL = 'https://www.cuelinks.com/api/v2';

function getEnvVar(name) {
  return (process.env[name] || '')
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2')
    .trim();
}

function getCuelinksApiKey() {
  return getEnvVar('CUELINKS_API_KEY') || getEnvVar('CUELINKSAPIKEY') || getEnvVar('CUELINKS_KEY');
}

function getAdminPasscodeEnv() {
  return getEnvVar('ADMIN_PASSCODE') || getEnvVar('ADMINPASSCODE');
}

function getSessionSecret() {
  const explicit = getEnvVar('ADMIN_SESSION_SECRET');
  if (explicit) return explicit;
  const passcode = getAdminPasscodeEnv();
  if (!passcode) return '';
  return crypto.createHash('sha256').update(`indianbuy-vercel-session:${passcode}`).digest('hex');
}

function verifyEnvPasscode(candidate, envPasscode) {
  const candidateDigest = crypto.createHash('sha256').update(candidate).digest();
  const envDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(candidateDigest, envDigest);
}

function signAdminToken() {
  const secret = getSessionSecret();
  if (!secret) return '';
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 12 * 60 * 60 * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyAdminToken(token) {
  const secret = getSessionSecret();
  if (!secret) return false;
  const parts = String(token || '').split('.');
  if (parts.length !== 2) return false;
  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    return decoded?.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function isAuthorized(req) {
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  return Boolean(token && verifyAdminToken(token));
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  try {
    return JSON.parse(Buffer.isBuffer(req.body) ? req.body.toString('utf8') : String(req.body));
  } catch {
    return {};
  }
}

function isBlockedPrivateHost(hostname) {
  const lower = String(hostname || '').toLowerCase();
  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '::1' ||
    lower === '0.0.0.0' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === '169.254.169.254'
  ) {
    return true;
  }
  const ipv4Match = lower.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4Match) {
    const [a, b] = [Number(ipv4Match[1]), Number(ipv4Match[2])];
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
  }
  return false;
}

function resolveAction(req) {
  if (req?.url) {
    try {
      const parsed = new URL(req.url, 'http://localhost');
      const qAction = parsed.searchParams.get('action');
      if (qAction) return qAction.trim().toLowerCase();
      const match = parsed.pathname.match(/^\/api\/admin\/([^/]+)/i);
      if (match) return match[1].toLowerCase();
    } catch {
      // Fall through to req.query
    }
  }
  const fromQuery = Array.isArray(req?.query?.action) ? req.query.action[0] : req?.query?.action;
  return fromQuery ? String(fromQuery).trim().toLowerCase() : '';
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');

  const action = resolveAction(req);
  const apiKey = getCuelinksApiKey();
  const envPasscode = getAdminPasscodeEnv();

  if (action === 'auth-status') {
    if (req.method !== 'GET') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    res.status(200).json({
      envConfigured: Boolean(envPasscode),
      hasClaimedAdmin: false,
      needsSetup: !envPasscode,
    });
    return;
  }

  if (action === 'bootstrap') {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    if (envPasscode) {
      res.status(403).json({ error: 'Admin access is already configured via environment variables.' });
      return;
    }
    res.status(503).json({
      error: 'On Vercel, set ADMIN_PASSCODE in Project Settings → Environment Variables and redeploy.',
    });
    return;
  }

  if (action === 'login') {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    const body = parseBody(req);
    const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
    if (!passcode) {
      res.status(400).json({ error: 'Passcode is required.' });
      return;
    }
    if (!envPasscode) {
      res.status(409).json({
        error: 'ADMIN_PASSCODE is not configured in Vercel Environment Variables.',
      });
      return;
    }
    if (!verifyEnvPasscode(passcode, envPasscode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    res.status(200).json({ token: signAdminToken() });
    return;
  }

  if (!isAuthorized(req)) {
    res.status(401).json({ error: 'Unauthorized: Valid admin session required.' });
    return;
  }

  if (action === 'overview') {
    if (req.method !== 'GET') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    res.status(200).json({
      apiConfigured: Boolean(apiKey),
      lastSyncAt: null,
      cacheEntries: 0,
      totalRequests: 0,
      cacheHits: 0,
      failedLogs: [],
      categoriesCount: 0,
      calculatorsCount: 76,
      blogPostsCount: 110,
      config: {
        featuredNote: getEnvVar('SITE_FEATURED_NOTE'),
        heroTagline: getEnvVar('SITE_HERO_TAGLINE'),
      },
    });
    return;
  }

  if (action === 'sync') {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    if (!apiKey) {
      res.status(503).json({ error: 'CUELINKS_API_KEY is not configured on the server.' });
      return;
    }
    try {
      const headers = {
        Authorization: `Token token="${apiKey}"`,
        Accept: 'application/json',
      };
      const [cRes, oRes] = await Promise.all([
        fetch(`${CUELINKS_BASE_URL}/campaigns.json?page=1&per_page=24&country_id=252`, { headers }),
        fetch(`${CUELINKS_BASE_URL}/offers.json?page=1&per_page=24`, { headers }),
      ]);
      const cText = await cRes.text();
      const oText = await oRes.text();
      let campaignsFetched = 0;
      let offersFetched = 0;
      try {
        const cJson = JSON.parse(cText);
        campaignsFetched = Array.isArray(cJson.campaigns) ? cJson.campaigns.length : 0;
      } catch {
        campaignsFetched = 0;
      }
      try {
        const oJson = JSON.parse(oText);
        offersFetched = Array.isArray(oJson.offers) ? oJson.offers.length : 0;
      } catch {
        offersFetched = 0;
      }
      res.status(200).json({
        ok: cRes.ok || oRes.ok,
        lastSyncAt: new Date().toISOString(),
        campaignsFetched,
        offersFetched,
      });
    } catch (err) {
      res.status(502).json({
        error: 'Failed to sync with affiliate API.',
        details: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  if (action === 'config') {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    res.status(501).json({
      error: 'On Vercel, update SITE_FEATURED_NOTE and SITE_HERO_TAGLINE in Project Settings → Environment Variables.',
    });
    return;
  }

  if (action === 'generate-link') {
    if (req.method !== 'POST') {
      res.status(405).json({ error: 'Method not allowed' });
      return;
    }
    if (!apiKey) {
      res.status(503).json({ error: 'CUELINKS_API_KEY is not configured on the server.' });
      return;
    }
    const body = parseBody(req);
    const rawUrl = typeof body.url === 'string' ? body.url.trim() : '';
    const subId = typeof body.subId === 'string' ? body.subId.trim().slice(0, 64) : '';
    const shorten = body.shorten !== false;

    if (!rawUrl) {
      res.status(400).json({ error: 'Valid destination URL is required.' });
      return;
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`);
    } catch {
      res.status(400).json({ error: 'Malformed URL format.' });
      return;
    }

    if (
      (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') ||
      isBlockedPrivateHost(parsedUrl.hostname)
    ) {
      res.status(400).json({ error: 'URL scheme or host is not permitted.' });
      return;
    }

    const params = new URLSearchParams({
      url: parsedUrl.toString(),
      shorten: shorten ? 'true' : 'false',
    });
    if (subId) params.set('subid', subId);

    try {
      const upstream = await fetch(`${CUELINKS_BASE_URL}/links.json?${params.toString()}`, {
        method: 'GET',
        headers: {
          Authorization: `Token token="${apiKey}"`,
          Accept: 'application/json',
        },
      });
      const rawText = (await upstream.text()).trim();
      let parsed;
      try {
        parsed = rawText ? JSON.parse(rawText) : { error: 'Empty response from affiliate API' };
      } catch {
        res.status(502).json({
          error: `Affiliate API returned an invalid response (HTTP ${upstream.status}).`,
        });
        return;
      }
      res.status(upstream.status).json(parsed);
    } catch (err) {
      res.status(502).json({
        error: 'Failed to reach affiliate API',
        details: err instanceof Error ? err.message : 'Unknown error',
      });
    }
    return;
  }

  res.status(404).json({ error: 'Unsupported admin endpoint' });
}
