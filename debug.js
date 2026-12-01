export default function handler(req, res) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO;
  
  res.status(200).json({
    pesan: "Cek status Environment Variables Vercel",
    token_terbaca: token ? "YA" : "TIDAK (Kosong)",
    panjang_token: token ? token.length : 0,
    awalan_token: token ? token.substring(0, 4) + "..." : "-",
    repo_terbaca: repo ? repo : "TIDAK ADA"
  });
}
