// ─── SmartSettle Pay — Constants ─────────────────────────────────────────────

export const USE_MAINNET = process.env.NEXT_PUBLIC_USE_MAINNET !== "false";

export const CELO_MAINNET = {
  chainId: "0xa4ec", // 42220
  chainName: "Celo Mainnet",
  nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
  rpcUrls: ["https://forno.celo.org"],
  blockExplorerUrls: ["https://celoscan.io"],
};

export const CELO_TESTNET = {
  chainId: "0xaef3", // 44787
  chainName: "Celo Alfajores Testnet",
  nativeCurrency: { name: "CELO", symbol: "CELO", decimals: 18 },
  rpcUrls: ["https://alfajores-forno.celo-testnet.org"],
  blockExplorerUrls: ["https://alfajores.celoscan.io"],
};

export const CHAIN = USE_MAINNET ? CELO_MAINNET : CELO_TESTNET;
export const EXPLORER = USE_MAINNET ? "https://celoscan.io" : "https://alfajores.celoscan.io";

export const SMARTSETTLE_ADDRESS =
  process.env.NEXT_PUBLIC_SMARTSETTLE_ADDRESS ||
  "0xed226558b3223DdEE404BCf9F99C7f50683C8263";

export const CUSD_ADDRESS = USE_MAINNET
  ? process.env.NEXT_PUBLIC_CUSD_MAINNET || "0x765DE816845861e75A25fCA122bb6898B8B1282a"
  : process.env.NEXT_PUBLIC_CUSD_TESTNET || "0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1";

// ─── ABIs ────────────────────────────────────────────────────────────────────

export const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function transfer(address to, uint256 amount) returns (bool)",
  "function approve(address spender, uint256 amount) returns (bool)",
  "function allowance(address owner, address spender) view returns (uint256)",
];

export const SMARTSETTLE_ABI = [
  "function submitBill(string memory provider, uint256 amount, string memory invoiceHash) external returns (uint256 billId)",
  "function payBill(uint256 billId) external",
  "function getBill(uint256 billId) external view returns (address payer, string memory provider, uint256 amount, uint256 negotiatedAmount, bool paid, string memory receiptHash)",
  "event BillSubmitted(uint256 indexed billId, address indexed payer, string provider, uint256 amount)",
  "event BillPaid(uint256 indexed billId, address indexed payer, uint256 amount, string receiptHash)",
];

// ─── Talent Protocol Tiers ────────────────────────────────────────────────────

export const TALENT_TIERS = [
  { min: 0,  max: 19,  label: "Newcomer",  color: "#666",    emoji: "🌱", discountBoost: 0 },
  { min: 20, max: 39,  label: "Builder",   color: "#4a9eff", emoji: "🔨", discountBoost: 0.02 },
  { min: 40, max: 59,  label: "Maker",     color: "#a855f7", emoji: "⚡", discountBoost: 0.05 },
  { min: 60, max: 79,  label: "Shaper",    color: "#f59e0b", emoji: "🚀", discountBoost: 0.08 },
  { min: 80, max: 100, label: "Architect", color: "#00d395", emoji: "🏛️", discountBoost: 0.12 },
];

export function getTalentTier(score) {
  return TALENT_TIERS.find((t) => score >= t.min && score <= t.max) || TALENT_TIERS[0];
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

export const fmt = (n, d = 2) => Number(n || 0).toFixed(d);
export const shortAddr = (a) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "");
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function isMiniPay() {
  if (typeof window === "undefined") return false;
  return (
    window.ethereum?.isMiniPay ||
    /Opera Mini|OPR\/|MiniPay/i.test(navigator?.userAgent || "")
  );
}
