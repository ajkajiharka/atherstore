export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const { password, appData } = body;

  // 1. Cek Password Admin
  if (!password || password !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Password Admin Salah!' });
  }

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const GITHUB_REPO = process.env.GITHUB_REPO; // Format: username/nama-repo

  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: 'Konfigurasi server belum lengkap.' });
  }

  const filePath = 'apps.json';
  const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${filePath}`;

  try {
    // 2. Ambil data apps.json saat ini dari GitHub
    const getRes = await fetch(apiUrl, {
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'User-Agent': 'AetherStore' }
    });
    
    if (!getRes.ok) throw new Error('Gagal mengambil file apps.json dari GitHub');
    const fileData = await getRes.json();
    
    // Decode base64
    const currentContent = Buffer.from(fileData.content, 'base64').toString('utf-8');
    const apps = JSON.parse(currentContent);

    // 3. Tambahkan aplikasi baru ke urutan paling atas
    apps.unshift(appData);

    // 4. Simpan kembali ke GitHub
    const newContent = Buffer.from(JSON.stringify(apps, null, 2)).toString('base64');
    
    const putRes = await fetch(apiUrl, {
      method: 'PUT',
      headers: { 
        Authorization: `token ${GITHUB_TOKEN}`, 
        'Content-Type': 'application/json',
        'User-Agent': 'AetherStore'
      },
      body: JSON.stringify({
        message: `Admin: Tambah aplikasi ${appData.name}`,
        content: newContent,
        sha: fileData.sha
      })
    });

    if (!putRes.ok) throw new Error('Gagal menyimpan ke GitHub');

    return res.status(200).json({ success: true, message: 'Aplikasi berhasil ditambahkan!' });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: error.message });
  }
}
