// Vercel serverless function: keeps the Unsplash key on the server.
module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'method_not_allowed' });

  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!key) return res.status(500).json({ error: 'missing_key' });

  const query = String(req.query.query || '').trim().slice(0, 100);
  if (!query) return res.status(400).json({ error: 'missing_query' });
  const perPage = Math.min(Math.max(parseInt(req.query.per_page, 10) || 7, 1), 10);

  const params = new URLSearchParams({ query, per_page: String(perPage), orientation: 'landscape' });
  try {
    const upstream = await fetch(`https://api.unsplash.com/search/photos?${params}`, {
      headers: { Authorization: `Client-ID ${key}`, 'Accept-Version': 'v1' }
    });
    if (!upstream.ok) return res.status(upstream.status).json({ error: 'unsplash_error' });
    const data = await upstream.json();
    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(data);
  } catch {
    return res.status(502).json({ error: 'network' });
  }
};
