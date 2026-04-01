/**
 * pages/api/talent.js
 * Server-side proxy — keeps TALENT_API_KEY secret from browser
 *
 * GET /api/talent?wallet=0xABC...
 */

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { wallet } = req.query;
  if (!wallet || !/^0x[a-fA-F0-9]{40}$/.test(wallet)) {
    return res.status(400).json({ error: "Invalid wallet address" });
  }

  const apiKey = process.env.TALENT_API_KEY;
  if (!apiKey) {
    // Return empty gracefully if not configured — don't break the app
    return res.status(200).json({ passports: [] });
  }

  try {
    const upstream = await fetch(
      `https://api.talentprotocol.com/api/v2/passports?id=${wallet}`,
      {
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
      }
    );

    if (upstream.status === 404) {
      return res.status(404).json({ error: "Passport not found" });
    }
    if (!upstream.ok) {
      throw new Error(`Talent API: ${upstream.status}`);
    }

    const data = await upstream.json();

    // Cache 5 minutes — builder scores update slowly
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json(data);
  } catch (err) {
    console.error("[talent proxy]", err.message);
    return res.status(500).json({ error: err.message });
  }
}
