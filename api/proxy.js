const BASE_URL = "https://api-faa.my.id";

export default async function handler(req, res) {
  // Allow CORS biar bisa diakses dari mana aja
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Ambil path dari query, contoh: /api/proxy?path=/wa/send
  const { path, ...queryParams } = req.query;

  if (!path) {
    return res.status(400).json({
      success: false,
      message: "Parameter 'path' wajib diisi. Contoh: /api/proxy?path=/wa/send&nomor=628xxx",
    });
  }

  // Gabungkan query params selain 'path'
  const queryString = new URLSearchParams(queryParams).toString();
  const targetUrl = `${BASE_URL}${path}${queryString ? "?" + queryString : ""}`;

  try {
    const fetchOptions = {
      method: req.method,
      headers: { "Content-Type": "application/json" },
    };

    if (req.method !== "GET" && req.body) {
      fetchOptions.body = JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const data = await response.json();
      return res.status(response.status).json(data);
    } else {
      const text = await response.text();
      return res.status(response.status).send(text);
    }
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Gagal konek ke API tujuan",
      error: error.message,
    });
  }
}
