export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { password, action, appData, appId } = req.body;

  // 🔐 PASSWORD ADMIN
  if (password !== 'azkadev112233') {
    return res.status(401).json({ error: 'Password Admin Salah!' });
  }

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const GITHUB_REPO = process.env.GITHUB_REPO; // Contoh: budi/aetherstore

  if (!GITHUB_TOKEN || !GITHUB_REPO) {
    return res.status(500).json({ error: 'Konfigurasi Vercel belum lengkap (GITHUB_TOKEN / GITHUB_REPO).' });
  }

  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/apps.json`;

  try {
    // 1. Ambil data apps.json saat ini
    const getRes = await fetch(url, {
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'User-Agent': 'AetherStore' }
    });
    const fileData = await getRes.json();
    let apps = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));

    // 2. Logika Aksi Admin
    if (action === 'save') {
      const idx = apps.findIndex(a => a.id === appData.id);
      if (idx > -1) apps[idx] = { ...apps[idx], ...appData };
      else apps.unshift(appData);
    } else if (action === 'delete') {
      apps = apps.filter(a => a.id !== appId);
    } else if (action === 'publish') {
      const idx = apps.findIndex(a => a.id === appId);
      if (idx > -1) apps[idx].is_published = true;
    }

    // 3. Simpan kembali ke GitHub
    const newContent = Buffer.from(JSON.stringify(apps, null, 2)).toString('base64');
    await fetch(url, {
      method: 'PUT',
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'AetherStore' },
      body: JSON.stringify({ message: `Admin: ${action} aplikasi`, content: newContent, sha: fileData.sha })
    });

    return res.status(200).json({ success: true, apps });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
