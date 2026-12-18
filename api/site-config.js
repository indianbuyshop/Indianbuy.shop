export default function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  res.status(200).json({
    featuredNote: (process.env.SITE_FEATURED_NOTE || '').trim(),
    heroTagline: (process.env.SITE_HERO_TAGLINE || '').trim(),
  });
}
