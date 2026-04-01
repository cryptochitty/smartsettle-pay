/**
 * /network-manifest
 * MiniPay submission requirement: full manifest of all external URLs,
 * subdomains, and origins your app uses.
 *
 * Include this URL in the MiniPay submission form under "Network manifest".
 */

import Head from "next/head";

const MANIFEST = [
  {
    category: "Blockchain RPC",
    entries: [
      {
        url: "https://forno.celo.org",
        purpose: "Celo Mainnet JSON-RPC — read balances, send transactions",
        type: "fetch",
      },
      {
        url: "https://alfajores-forno.celo-testnet.org",
        purpose: "Celo Alfajores Testnet RPC — development/testing only",
        type: "fetch",
      },
    ],
  },
  {
    category: "SmartSettle Backend",
    entries: [
      {
        url: "https://smartsettle-api.onrender.com",
        purpose: "FastAPI backend — AI negotiation computation (/negotiate endpoint)",
        type: "fetch",
      },
    ],
  },
  {
    category: "Talent Protocol",
    entries: [
      {
        url: "https://api.talentprotocol.com",
        purpose: "Builder Score lookup by wallet address — proxied server-side via /api/talent",
        type: "server-side fetch (API key never exposed to browser)",
      },
    ],
  },
  {
    category: "JavaScript Libraries (CDN)",
    entries: [
      {
        url: "https://cdn.jsdelivr.net/npm/ethers@5.7.2/dist/ethers.esm.min.js",
        purpose: "ethers.js — Ethereum/Celo wallet and contract interactions",
        type: "dynamic import",
      },
    ],
  },
  {
    category: "Fonts",
    entries: [
      {
        url: "https://fonts.googleapis.com",
        purpose: "Google Fonts CSS — Syne (display) and DM Mono (monospace)",
        type: "stylesheet link",
      },
      {
        url: "https://fonts.gstatic.com",
        purpose: "Google Fonts static assets — font files",
        type: "font resource",
      },
    ],
  },
  {
    category: "Block Explorer",
    entries: [
      {
        url: "https://celoscan.io",
        purpose: "Transaction receipt links — opened in new tab by user only",
        type: "user navigation (not fetched)",
      },
    ],
  },
];

export default function NetworkManifest() {
  return (
    <>
      <Head>
        <title>Network Manifest — SmartSettle Pay</title>
      </Head>
      <div style={s.root}>
        <a href="/minipay" style={s.back}>← Back to App</a>
        <h1 style={s.h1}>Network Manifest</h1>
        <p style={s.sub}>
          All external URLs, subdomains, and origins used by SmartSettle Pay.
          Required for MiniPay Mini App submission.
        </p>

        {MANIFEST.map((group) => (
          <div key={group.category} style={s.group}>
            <h2 style={s.h2}>{group.category}</h2>
            {group.entries.map((entry) => (
              <div key={entry.url} style={s.entry}>
                <div style={s.url}>{entry.url}</div>
                <div style={s.purpose}>{entry.purpose}</div>
                <div style={s.type}>Type: {entry.type}</div>
              </div>
            ))}
          </div>
        ))}

        <div style={s.footer}>
          <p style={s.footerText}>
            Contract:{" "}
            <a
              href="https://celoscan.io/address/0xed226558b3223DdEE404BCf9F99C7f50683C8263"
              target="_blank"
              rel="noreferrer"
              style={s.link}
            >
              0xed226558…C8263 ↗
            </a>
          </p>
          <p style={s.footerText}>
            App URL: <span style={s.link}>https://smartsettle-seven.vercel.app/minipay</span>
          </p>
        </div>
      </div>
    </>
  );
}

const s = {
  root: {
    maxWidth: 480, margin: "0 auto",
    padding: "20px 16px",
    background: "#09090f", minHeight: "100dvh",
    color: "#c8c8d8", fontFamily: "system-ui, sans-serif",
  },
  back: { color: "#00d395", textDecoration: "none", fontSize: 13 },
  h1: { fontSize: 20, fontWeight: 800, color: "#e8e8f0", margin: "14px 0 6px" },
  sub: { fontSize: 12, color: "#555", marginBottom: 24, lineHeight: 1.6 },
  group: { marginBottom: 24 },
  h2: {
    fontSize: 11, color: "#00d395",
    fontFamily: "monospace", letterSpacing: 1.5,
    textTransform: "uppercase", marginBottom: 10,
    borderBottom: "1px solid #1e1e30", paddingBottom: 6,
  },
  entry: {
    background: "#0f0f1e", border: "1px solid #1e1e30",
    borderRadius: 10, padding: "10px 12px",
    marginBottom: 8,
  },
  url: {
    fontFamily: "monospace", fontSize: 12,
    color: "#4a9eff", wordBreak: "break-all", marginBottom: 4,
  },
  purpose: { fontSize: 12, color: "#888", marginBottom: 4 },
  type: { fontSize: 10, color: "#555", fontFamily: "monospace" },
  footer: {
    marginTop: 24, paddingTop: 16,
    borderTop: "1px solid #1e1e30",
  },
  footerText: { fontSize: 12, color: "#555", marginBottom: 6 },
  link: { color: "#00d395", textDecoration: "none" },
};
