export const config = { api: { bodyParser: { sizeLimit: '10mb' } } };

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  try {
    const { image } = req.body; // Berupa Base64 string
    if (!image) return res.status(400).json({ error: 'Gambar tidak ditemukan' });

    const buffer = Buffer.from(image.split(',')[1], 'base64');
    const blob = new Blob([buffer], { type: 'image/jpeg' });
    
    // Upload ke Catbox.moe (Gratis, tanpa API Key)
    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    formData.append('fileToUpload', blob, 'aetherstore_upload.jpg');

    const response = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      body: formData
    });
    
    const imageUrl = await response.text();
    return res.status(200).json({ url: imageUrl });
  } catch (error) {
    return res.status(500).json({ error: 'Gagal mengunggah gambar: ' + error.message });
  }
}
