export default async function handler(req, res) {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL eksik' });
  try {
    const response = await fetch(url, {
      headers: { 'User-Agent': 'VLC/3.0.18 LibVLC/3.0.18' }
    });
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', response.headers.get('content-type') || 'application/vnd.apple.mpegurl');
    const buffer = await response.arrayBuffer();
    res.send(Buffer.from(buffer));
  } catch (error) {
    res.status(500).json({ error: 'Yayın çekilemedi' });
  }
}
