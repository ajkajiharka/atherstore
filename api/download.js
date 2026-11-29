/**
 * Vercel Serverless Function: Proxy unduhan MediaFire
 * Endpoint: GET /download?url=<mediafire-url>
 * 
 * Alur:
 * 1. Terima URL MediaFire
 * 2. Fetch halaman MediaFire → ekstrak direct link
 * 3. Stream file ke client
 * 4. Set header Content-Disposition + Content-Length
 */

const MEDIAFIRE_REGEX = /(https:\/\/download[^\s"'<>]+)/;

module.exports = async (req, res) => {
  // CORS headers (untuk kasus dipanggil dari domain lain)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const mediafireUrl = req.query.url;

  if (!mediafireUrl || !mediafireUrl.includes('mediafire.com')) {
    return res.status(400).json({ error: 'URL MediaFire tidak valid.' });
  }

  try {
    // ─── 1. Ambil HTML halaman MediaFire ───
    const pageRes = await fetch(mediafireUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml',
        'Accept-Language': 'en-US,en;q=0.9'
      }
    });

    if (!pageRes.ok) {
      return res.status(502).json({ error: 'Gagal mengakses halaman MediaFire.' });
    }

    const html = await pageRes.text();

    // ─── 2. Ekstrak direct link ───
    const match = html.match(MEDIAFIRE_REGEX);
    if (!match) {
      return res.status(404).json({ error: 'Direct link tidak ditemukan. Periksa URL MediaFire.' });
    }
    const directLink = match[1].replace(/&amp;/g, '&');

    // ─── 3. Ambil file ───
    const fileRes = await fetch(directLink, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36',
        'Referer': 'https://www.mediafire.com/'
      }
    });

    if (!fileRes.ok) {
      return res.status(502).json({ error: `Gagal mengambil file (${fileRes.status}).` });
    }

    // ─── 4. Set headers ───
    const contentDisposition = fileRes.headers.get('content-disposition') || '';
    let fileName = 'aplikasi.apk';
    const fnMatch = contentDisposition.match(/filename\*?=(?:UTF-8'')?["']?([^"';\n]+)/i);
    if (fnMatch) fileName = decodeURIComponent(fnMatch[1].replace(/["']/g,''));

    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.setHeader('Content-Type', fileRes.headers.get('content-type') || 'application/vnd.android.package-archive');
    
    const contentLength = fileRes.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    res.setHeader('Cache-Control', 'no-store');

    // ─── 5. Stream ke client ───
    const reader = fileRes.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      res.write(Buffer.from(value));
    }
    res.end();

  } catch (err) {
    console.error('[download error]', err);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Terjadi kesalahan server: ' + err.message });
    } else {
      res.end();
    }
  }
};
