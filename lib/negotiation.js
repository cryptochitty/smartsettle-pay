// ─── SmartSettle Pay — AI Negotiation ────────────────────────────────────────
// Calls your FastAPI backend on Render, falls back to local simulation

const API_URL = process.env.NEXT_PUBLIC_API_URL || "https://smartsettle-api.onrender.com";

/**
 * Run AI negotiation for a bill.
 * @param {string} provider  - Biller name (e.g. "Airtel", "BSNL")
 * @param {number} amount    - Invoice amount in USD
 * @param {number} builderScore - Talent Protocol Builder Score (0-100)
 * @returns {{ negotiatedAmount, discountPct, message, savings }}
 */
export async function runNegotiation(provider, amount, builderScore = 0) {
  try {
    const res = await fetch(`${API_URL}/negotiate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, amount, builder_score: builderScore }),
      signal: AbortSignal.timeout(15000),
    });

    if (!res.ok) throw new Error("Backend unavailable");
    const data = await res.json();

    return {
      negotiatedAmount: data.negotiated_amount,
      discountPct: data.discount_pct,
      message: data.message || `Saved ${data.discount_pct}% with ${provider}`,
      savings: amount - data.negotiated_amount,
    };
  } catch {
    // Fallback: local simulation
    return simulateNegotiation(provider, amount, builderScore);
  }
}

/**
 * Local simulation used when backend is unavailable.
 * Builder Score boosts discount by up to 12%.
 */
function simulateNegotiation(provider, amount, builderScore) {
  const base = 0.05 + Math.random() * 0.15; // 5–20% base
  const boost = (builderScore / 100) * 0.12;  // up to 12% from Builder Score
  const discount = Math.min(base + boost, 0.30); // cap at 30%
  const negotiatedAmount = amount * (1 - discount);
  const discountPct = (discount * 100).toFixed(1);

  return {
    negotiatedAmount: parseFloat(negotiatedAmount.toFixed(4)),
    discountPct,
    message: `AI negotiated ${discountPct}% off your ${provider} bill`,
    savings: parseFloat((amount - negotiatedAmount).toFixed(4)),
  };
}

/**
 * Simulate the negotiation log steps for UI animation.
 */
export const NEGOTIATION_STEPS = (provider) => [
  `→ Connecting to ${provider} billing API…`,
  `→ Retrieving account history…`,
  `→ Analyzing payment patterns…`,
  `→ Submitting discount request…`,
  `→ Applying loyalty credits…`,
  `→ Finalizing best offer…`,
];
