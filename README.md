# AetherStore

Website downloader aplikasi premium dengan proxy MediaFire via Vercel.

## Deploy

1. Fork / clone repo ini
2. Import ke [vercel.com](https://vercel.com)
3. Deploy otomatis
4. Edit `APPS` di `index.html` untuk menambah aplikasi

## Cara menambah aplikasi

Buka `index.html`, cari `const APPS = [`, tambahkan objek baru:

```js
{
  id: 'myapp',
  name: 'My App',
  tagline: 'Sub-judul',
  desc: 'Deskripsi...',
  version: 'v1.0.0',
  size: 50,
  category: 'Tools',
  icon: 'code',
  link: 'https://www.mediafire.com/file/KODE/file.apk/file'
}
