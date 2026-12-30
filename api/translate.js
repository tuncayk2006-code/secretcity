// Vercel function: translates texts to Azerbaijani.
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });

  const texts = req.body && req.body.texts;
  if (!Array.isArray(texts) || !texts.length || texts.length > 20) {
    return res.status(400).json({ error: 'bad_request' });
  }

  const translate = async (text) => {
    const q = String(text).slice(0, 5000);
    const response = await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=az&dt=t', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ q })
    });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    return data[0].map((part) => part[0]).join('');
  };

  const results = await Promise.allSettled(texts.map(translate));
  return res.status(200).json({
    translations: results.map((r) => (r.status === 'fulfilled' ? r.value : null))
  });
};
