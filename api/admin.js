export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  const { password, action, appData, appId } = body;

  // 🔐 PASSWORD ADMIN
  if (password !== 'azkadev112233') {
    return res.status(401).json({ error: 'Password Admin Salah!' });
  }

  // ========================================================
  // ⚠️ MASUKKAN TOKEN DAN REPO ANDA DI SINI
  // ========================================================
  const GITHUB_TOKEN = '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'; // <--- GANTI DENGAN TOKEN BARU
  const GITHUB_REPO = 'ajkajiharka/atherstore';       // <--- SUDAH SAYA ISI OTOMATIS
  // ========================================================

  if (!GITHUB_TOKEN || GITHUB_TOKEN.includes('ghp_TOKEN_BARU')) {
    return res.status(500).json({ error: 'Token GitHub belum dimasukkan di api/admin.js' });
  }

  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/apps.json`;

  try {
    const getRes = await fetch(url, {
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'User-Agent': 'AetherStore' }
    });
    
    if (!getRes.ok) {
        const errData = await getRes.json();
        throw new Error(`Gagal akses GitHub. Pastikan Token & Repo benar. (${errData.message || getRes.status})`);
    }
    
    const fileData = await getRes.json();
    let apps = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));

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

    const newContent = Buffer.from(JSON.stringify(apps, null, 2)).toString('base64');
    const putRes = await fetch(url, {
      method: 'PUT',
      headers: { Authorization: `token ${GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'AetherStore' },
      body: JSON.stringify({ message: `Admin: ${action} aplikasi`, content: newContent, sha: fileData.sha })
    });

    if (!putRes.ok) throw new Error('Gagal menyimpan perubahan ke GitHub.');

    return res.status(200).json({ success: true, apps });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
