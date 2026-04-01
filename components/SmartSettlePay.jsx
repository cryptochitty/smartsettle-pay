// ─── SmartSettle Pay — Main Component ────────────────────────────────────────
// MiniPay-optimized: auto-connects wallet, Celo Mainnet, cUSD payments
// Integrates: AI negotiation, Talent Protocol Builder Score, on-chain receipts

import { useState, useEffect, useRef, useCallback } from "react";
import TalentGate from "./TalentGate";
import StepBar from "./StepBar";
import Toast from "./Toast";
import {
  CHAIN, CUSD_ADDRESS, SMARTSETTLE_ADDRESS,
  ERC20_ABI, SMARTSETTLE_ABI, EXPLORER,
  fmt, shortAddr, sleep, isMiniPay, getTalentTier,
} from "../lib/constants";
import { connectWallet, getCusdBalance } from "../lib/wallet";
import { runNegotiation, NEGOTIATION_STEPS } from "../lib/negotiation";

// ─── Step IDs ─────────────────────────────────────────────────────────────────
const STEP = { UPLOAD: 0, NEGOTIATE: 1, APPROVE: 2, PAY: 3, RECEIPT: 4 };

export default function SmartSettlePay() {
  // Wallet
  const [account, setAccount]       = useState(null);
  const [balance, setBalance]       = useState(null);
  const [connecting, setConnecting] = useState(false);
  const [miniPay, setMiniPay]       = useState(false);
  const providerRef = useRef(null);
  const signerRef   = useRef(null);

  // Bill form
  const [provider, setProvider]     = useState("");
  const [amount, setAmount]         = useState("");
  const [invoiceFile, setFile]      = useState(null);
  const [preview, setPreview]       = useState(null);
  const fileRef = useRef();

  // Talent Protocol
  const [builderScore, setBuilderScore] = useState(0);

  // Negotiation
  const [step, setStep]             = useState(STEP.UPLOAD);
  const [logLines, setLogLines]     = useState([]);
  const [negotiated, setNegotiated] = useState(null);

  // Payment
  const [approving, setApproving]   = useState(false);
  const [paying, setPaying]         = useState(false);
  const [receipt, setReceipt]       = useState(null);

  // UI
  const [error, setError]           = useState(null);
  const [toast, setToast]           = useState(null);

  const showToast = useCallback((msg, type = "info") => {
    setToast({ msg, type, key: Date.now() });
  }, []);

  // ── Detect MiniPay on mount ──────────────────────────────────────────────
  useEffect(() => {
    const mp = isMiniPay();
    setMiniPay(mp);
    // MiniPay auto-connects on load
    if (mp && window.ethereum) connect();
  }, []);

  // ── Connect Wallet ───────────────────────────────────────────────────────
  async function connect() {
    if (connecting || account) return;
    setConnecting(true);
    setError(null);
    try {
      const { provider, signer, account: acc } = await connectWallet();
      providerRef.current = provider;
      signerRef.current   = signer;
      setAccount(acc);
      const bal = await getCusdBalance(acc, provider);
      setBalance(bal);
      showToast("Wallet connected ✓", "success");
    } catch (e) {
      setError(e.message);
    } finally {
      setConnecting(false);
    }
  }

  // ── Refresh balance ──────────────────────────────────────────────────────
  async function refreshBalance() {
    if (!account || !providerRef.current) return;
    const bal = await getCusdBalance(account, providerRef.current);
    setBalance(bal);
  }

  // ── Handle file upload ───────────────────────────────────────────────────
  function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file);
    if (file.type.startsWith("image/")) {
      setPreview({ type: "image", url: URL.createObjectURL(file) });
    } else {
      setPreview({ type: "pdf", name: file.name });
    }
    // TODO: call /api/extract to OCR the invoice and auto-fill fields
    if (!provider) setProvider("My Provider");
    if (!amount)   setAmount("25.00");
  }

  // ── Step 0 → 1: Start negotiation ───────────────────────────────────────
  async function handleNegotiate() {
    if (!provider.trim() || !parseFloat(amount)) {
      setError("Please enter provider name and invoice amount");
      return;
    }
    setError(null);
    setStep(STEP.NEGOTIATE);
    setLogLines([]);

    // Animate log lines
    const steps = NEGOTIATION_STEPS(provider);
    for (let i = 0; i < steps.length; i++) {
      await sleep(350);
      setLogLines((prev) => [...prev, steps[i]]);
    }

    try {
      const result = await runNegotiation(provider, parseFloat(amount), builderScore);
      setNegotiated(result);
      setStep(STEP.APPROVE);
      showToast(`Saved ${result.discountPct}% 🎉`, "success");
    } catch (e) {
      setError("Negotiation failed: " + e.message);
      setStep(STEP.UPLOAD);
    }
  }

  // ── Step 2: Approve cUSD spend ───────────────────────────────────────────
  async function handleApprove() {
    if (!signerRef.current) return;
    setApproving(true);
    setError(null);
    try {
      const { ethers } = await import("ethers");
      const token = new ethers.Contract(CUSD_ADDRESS, ERC20_ABI, signerRef.current);
      const amountWei = ethers.utils.parseUnits(
        negotiated.negotiatedAmount.toFixed(18), 18
      );
      const tx = await token.approve(SMARTSETTLE_ADDRESS, amountWei);
      showToast("Approving spend…");
      await tx.wait();
      setStep(STEP.PAY);
      showToast("Approved ✓", "success");
    } catch (e) {
      setError("Approval failed: " + (e.reason || e.message));
    } finally {
      setApproving(false);
    }
  }

  // ── Step 3: Submit bill + pay ────────────────────────────────────────────
  async function handlePay() {
    if (!signerRef.current) return;
    setPaying(true);
    setError(null);
    try {
      const { ethers } = await import("ethers");
      const contract = new ethers.Contract(
        SMARTSETTLE_ADDRESS, SMARTSETTLE_ABI, signerRef.current
      );

      const amountWei = ethers.utils.parseUnits(
        negotiated.negotiatedAmount.toFixed(18), 18
      );
      const invoiceHash = `ipfs://smartsettle-${Date.now()}`;

      // Submit bill
      showToast("Submitting bill on-chain…");
      const tx1 = await contract.submitBill(provider, amountWei, invoiceHash);
      const rx1  = await tx1.wait();

      // Extract billId from event
      const event = rx1.events?.find((e) => e.event === "BillSubmitted");
      const billId = event?.args?.billId?.toNumber() ?? Math.floor(Math.random() * 9999);

      // Pay bill
      showToast("Processing payment…");
      const tx2 = await contract.payBill(billId);
      const rx2  = await tx2.wait();

      setReceipt({
        billId,
        provider,
        originalAmount: parseFloat(amount),
        negotiatedAmount: negotiated.negotiatedAmount,
        savings: negotiated.savings,
        discountPct: negotiated.discountPct,
        txHash: rx2.transactionHash,
      });

      await refreshBalance();
      setStep(STEP.RECEIPT);
      showToast("Payment complete! 🎉", "success");
    } catch (e) {
      setError("Payment failed: " + (e.reason || e.message));
    } finally {
      setPaying(false);
    }
  }

  // ── Reset full flow ──────────────────────────────────────────────────────
  function reset() {
    setStep(STEP.UPLOAD);
    setProvider("");
    setAmount("");
    setFile(null);
    setPreview(null);
    setNegotiated(null);
    setReceipt(null);
    setLogLines([]);
    setError(null);
  }

  const tier = getTalentTier(builderScore);

  // ════════════════════════════════════════════════════════════════════════
  return (
    <div style={s.root}>
      {/* Toast */}
      {toast && (
        <Toast
          key={toast.key}
          message={toast.msg}
          type={toast.type}
          onDone={() => setToast(null)}
        />
      )}

      {/* Header */}
      <header style={s.header}>
        <div style={s.logo}>
          <span style={s.logoIcon}>⚖</span>
          <div>
            <div style={s.logoText}>SmartSettle Pay</div>
            <div style={s.logoSub}>MINIPAY · CELO</div>
          </div>
        </div>
        {account ? (
          <div style={s.walletChip}>
            <span style={s.greenDot} />
            <span style={s.chipText}>{shortAddr(account)}</span>
            {balance !== null && (
              <span style={s.chipBadge}>{fmt(balance)} cUSD</span>
            )}
          </div>
        ) : (
          // MiniPay requirement: NO connect button — show connecting state only
          <div style={s.connectingChip}>
            <span style={s.connectingDot} />
            <span style={s.chipText}>{connecting ? "Connecting…" : "Waiting…"}</span>
          </div>
        )}
      </header>

      {/* Step bar */}
      <StepBar current={step} />

      {/* Main */}
      <main style={s.main}>

        {/* Talent Gate — shows after wallet connect */}
        {account && (
          <TalentGate address={account} onVerified={setBuilderScore} />
        )}

        {/* ══ STEP 0: Upload ══ */}
        {step === STEP.UPLOAD && (
          <div style={s.card}>
            <div style={s.cardTitle}>Upload Invoice</div>
            <div style={s.cardSub}>Photo or PDF — AI extracts all details</div>

            {/* Drop zone */}
            <div style={s.dropZone} onClick={() => fileRef.current?.click()}>
              {preview?.type === "image" ? (
                <img src={preview.url} alt="Invoice" style={s.previewImg} />
              ) : preview?.type === "pdf" ? (
                <div style={s.pdfPreview}>📄<br /><span style={s.pdfName}>{preview.name}</span></div>
              ) : (
                <>
                  <span style={{ fontSize: 36 }}>📎</span>
                  <span style={s.dropText}>Tap to upload invoice</span>
                  <span style={s.dropHint}>JPG · PNG · PDF</span>
                </>
              )}
              <input
                ref={fileRef}
                type="file"
                accept="image/*,application/pdf"
                style={{ display: "none" }}
                onChange={handleFile}
              />
            </div>

            {/* Provider */}
            <div style={s.field}>
              <label style={s.label}>Provider / Biller</label>
              <input
                style={s.input}
                placeholder="Airtel, BSNL, EB Board…"
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
              />
            </div>

            {/* Amount */}
            <div style={s.field}>
              <label style={s.label}>Invoice Amount (cUSD)</label>
              <div style={s.amountWrap}>
                <span style={s.amountPrefix}>$</span>
                <input
                  style={{ ...s.input, paddingLeft: 28, flex: 1 }}
                  type="number"
                  inputMode="decimal"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            {builderScore > 0 && (
              <div style={s.boostHint}>
                {tier.emoji} {tier.label} tier — extra{" "}
                <strong>+{(tier.discountBoost * 100).toFixed(0)}%</strong> discount boost active
              </div>
            )}

            {error && <div style={s.errorBox}>{error}</div>}

            <button
              style={{
                ...s.primaryBtn,
                opacity: (!provider || !amount || !account) ? 0.45 : 1,
              }}
              disabled={!provider || !amount || !account}
              onClick={handleNegotiate}
            >
              {!account ? "⏳ Connecting wallet…" : "🤖 Negotiate Best Price"}
            </button>

            {/* MiniPay: NO connect button — connection is automatic */}
            {!account && !connecting && (
              <div style={s.autoConnectNote}>
                🔄 Auto-connecting to MiniPay wallet…
              </div>
            )}
          </div>
        )}

        {/* ══ STEP 1: Negotiating ══ */}
        {step === STEP.NEGOTIATE && (
          <div style={s.card}>
            <div style={s.cardTitle}>AI Negotiating…</div>
            <div style={s.cardSub}>Agent is contacting {provider}</div>
            <div style={s.spinnerCenter}>
              <div style={s.bigSpinner} />
              <span style={s.spinnerText}>Finding best discount</span>
            </div>
            <div style={s.logBox}>
              {logLines.map((line, i) => (
                <div key={i} style={s.logLine}>{line}</div>
              ))}
              {logLines.length < NEGOTIATION_STEPS(provider).length && (
                <div style={{ ...s.logLine, opacity: 0.5 }}>→ ...</div>
              )}
            </div>
          </div>
        )}

        {/* ══ STEP 2: Approve ══ */}
        {step === STEP.APPROVE && negotiated && (
          <div style={s.card}>
            <div style={s.cardTitle}>Deal Secured! 🎉</div>

            <div style={s.savingsBanner}>
              <div style={s.savingsLabel}>You save</div>
              <div style={s.savingsNum}>{negotiated.discountPct}%</div>
              <div style={s.savingsMsg}>{negotiated.message}</div>
            </div>

            <div style={s.priceRow}>
              <div style={s.priceCol}>
                <div style={s.priceLabel}>Original</div>
                <div style={{ ...s.priceVal, textDecoration: "line-through", color: "#555" }}>
                  ${fmt(amount)} cUSD
                </div>
              </div>
              <div style={s.arrow}>→</div>
              <div style={s.priceCol}>
                <div style={s.priceLabel}>You Pay</div>
                <div style={{ ...s.priceVal, color: "#00d395" }}>
                  ${fmt(negotiated.negotiatedAmount)} cUSD
                </div>
              </div>
            </div>

            {error && <div style={s.errorBox}>{error}</div>}

            <button style={s.primaryBtn} onClick={handleApprove} disabled={approving}>
              {approving ? "Approving spend…" : "✅ Approve cUSD Spend"}
            </button>
            <button style={s.ghostBtn} onClick={reset}>Start Over</button>
          </div>
        )}

        {/* ══ STEP 3: Pay ══ */}
        {step === STEP.PAY && negotiated && (
          <div style={s.card}>
            <div style={s.cardTitle}>Confirm & Pay</div>

            <div style={s.confirmBox}>
              {[
                ["Provider", provider],
                ["Amount",   `$${fmt(negotiated.negotiatedAmount)} cUSD`],
                ["Discount", `-${negotiated.discountPct}%`],
                ["Network",  "Celo Mainnet"],
                ["Receipt",  "On-chain"],
              ].map(([k, v]) => (
                <div key={k} style={s.confirmRow}>
                  <span style={s.confirmKey}>{k}</span>
                  <span style={{ ...s.confirmVal, color: k === "Amount" || k === "Discount" ? "#00d395" : "#e8e8f0" }}>
                    {v}
                  </span>
                </div>
              ))}
            </div>

            {error && <div style={s.errorBox}>{error}</div>}

            <button style={s.primaryBtn} onClick={handlePay} disabled={paying}>
              {paying ? "Processing on Celo…" : "💳 Pay Now"}
            </button>
            <button style={s.ghostBtn} onClick={reset}>Cancel</button>
          </div>
        )}

        {/* ══ STEP 4: Receipt ══ */}
        {step === STEP.RECEIPT && receipt && (
          <div style={s.card}>
            <div style={s.successIcon}>✅</div>
            <div style={s.cardTitle}>Payment Complete!</div>
            <div style={s.cardSub}>Immutable receipt stored on Celo</div>

            <div style={s.receiptCard}>
              <div style={s.receiptHeader}>ON-CHAIN RECEIPT</div>
              {[
                ["Bill ID",     `#${receipt.billId}`],
                ["Provider",    receipt.provider],
                ["Original",    `$${fmt(receipt.originalAmount)} cUSD`],
                ["Paid",        `$${fmt(receipt.negotiatedAmount)} cUSD`],
                ["You Saved",   `$${fmt(receipt.savings)} cUSD (${receipt.discountPct}%)`],
              ].map(([k, v]) => (
                <div key={k} style={s.receiptRow}>
                  <span style={s.receiptKey}>{k}</span>
                  <span style={{
                    ...s.receiptVal,
                    color: k === "You Saved" || k === "Paid" ? "#00d395" : "#e8e8f0",
                  }}>{v}</span>
                </div>
              ))}
              <div style={s.receiptDivider} />
              <div style={s.receiptRow}>
                <span style={s.receiptKey}>Tx Hash</span>
                <a
                  href={`${EXPLORER}/tx/${receipt.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  style={s.txLink}
                >
                  {shortAddr(receipt.txHash)} ↗
                </a>
              </div>
            </div>

            {balance !== null && (
              <div style={s.balanceRow}>
                <span>New Balance</span>
                <span style={{ color: "#00d395", fontWeight: 700 }}>{fmt(balance)} cUSD</span>
              </div>
            )}

            <button style={s.primaryBtn} onClick={reset}>Pay Another Bill</button>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer style={s.footer}>
        <div style={s.footerText}>SmartSettle · Celo · ERC-8004 Agent NFT #3234</div>
        <div style={s.footerLinks}>
          <a href={`${EXPLORER}/address/${SMARTSETTLE_ADDRESS}`} target="_blank" rel="noreferrer" style={s.footerLink}>
            Contract ↗
          </a>
          <span style={{ color: "#222" }}>·</span>
          <a href="https://smartsettle-seven.vercel.app" target="_blank" rel="noreferrer" style={s.footerLink}>
            Web App ↗
          </a>
          <span style={{ color: "#222" }}>·</span>
          <a href="/terms" style={s.footerLink}>Terms</a>
          <span style={{ color: "#222" }}>·</span>
          <a href="/privacy" style={s.footerLink}>Privacy</a>
        </div>
      </footer>
    </div>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  root: {
    minHeight: "100dvh",
    background: "#09090f",
    color: "#e8e8f0",
    fontFamily: "var(--font-display)",
    display: "flex",
    flexDirection: "column",
    maxWidth: 480,
    minWidth: 360,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "14px 18px",
    background: "#0d0d1a",
    borderBottom: "1px solid #1a1a2e",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoIcon: { fontSize: 24 },
  logoText: { fontSize: 16, fontWeight: 800, letterSpacing: "-0.5px", lineHeight: 1 },
  logoSub: {
    fontSize: 9, color: "#00d395",
    fontFamily: "var(--font-mono)", letterSpacing: 2, marginTop: 2,
  },
  walletChip: {
    display: "flex", alignItems: "center", gap: 7,
    background: "#151525", border: "1px solid #2a2a3e",
    borderRadius: 20, padding: "6px 12px",
  },
  greenDot: { width: 7, height: 7, borderRadius: "50%", background: "#00d395" },
  chipText: { fontFamily: "var(--font-mono)", fontSize: 11, color: "#aaa" },
  chipBadge: {
    background: "#00d39520", color: "#00d395",
    borderRadius: 10, padding: "2px 7px",
    fontFamily: "var(--font-mono)", fontSize: 10,
  },
  connectingChip: {
    display: "flex", alignItems: "center", gap: 7,
    background: "#151525", border: "1px solid #2a2a3e",
    borderRadius: 20, padding: "6px 12px",
    opacity: 0.7,
  },
  connectingDot: {
    width: 7, height: 7, borderRadius: "50%",
    background: "#f59e0b",
    animation: "blink 1s infinite",
  },
  autoConnectNote: {
    textAlign: "center", fontSize: 12,
    color: "#555", fontFamily: "var(--font-mono)",
    padding: "4px 0",
  },
  main: { flex: 1, padding: 16, display: "flex", flexDirection: "column", gap: 14 },
  card: {
    background: "#0f0f1e",
    border: "1px solid #1e1e30",
    borderRadius: 18,
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 14,
  },
  cardTitle: { fontSize: 20, fontWeight: 800, letterSpacing: "-0.5px" },
  cardSub: { fontSize: 12, color: "#555", marginTop: -8 },
  dropZone: {
    border: "2px dashed #2a2a3e", borderRadius: 14,
    minHeight: 110, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center",
    gap: 8, cursor: "pointer", padding: 16,
    transition: "border-color 0.2s",
  },
  previewImg: { maxWidth: "100%", maxHeight: 150, borderRadius: 8, objectFit: "contain" },
  pdfPreview: { textAlign: "center", fontSize: 32 },
  pdfName: { fontSize: 11, color: "#666", fontFamily: "var(--font-mono)" },
  dropText: { fontSize: 13, fontWeight: 700 },
  dropHint: { fontSize: 11, color: "#555", fontFamily: "var(--font-mono)" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: {
    fontSize: 10, color: "#666",
    fontFamily: "var(--font-mono)", letterSpacing: 1, textTransform: "uppercase",
  },
  input: {
    background: "#090912", border: "1px solid #2a2a3e", borderRadius: 11,
    color: "#e8e8f0", padding: "12px 14px", fontSize: 15,
    fontFamily: "var(--font-display)", outline: "none", width: "100%",
    boxSizing: "border-box",
  },
  amountWrap: { position: "relative", display: "flex", alignItems: "center" },
  amountPrefix: {
    position: "absolute", left: 12,
    color: "#555", fontSize: 14, pointerEvents: "none",
  },
  boostHint: {
    background: "#00d39510", border: "1px solid #00d39520",
    borderRadius: 10, padding: "8px 12px",
    fontSize: 12, color: "#00d395",
  },
  errorBox: {
    background: "#ff4b4b10", border: "1px solid #ff4b4b30",
    borderRadius: 10, padding: "10px 12px",
    color: "#ff8888", fontSize: 12, fontFamily: "var(--font-mono)",
  },
  primaryBtn: {
    background: "#00d395", color: "#000", border: "none",
    borderRadius: 13, padding: "15px 0",
    fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15,
    cursor: "pointer", width: "100%", transition: "opacity 0.2s",
  },
  ghostBtn: {
    background: "transparent", color: "#444", border: "none",
    padding: "8px 0", fontSize: 13, cursor: "pointer", width: "100%",
    fontFamily: "var(--font-display)",
  },
  spinnerCenter: {
    display: "flex", flexDirection: "column",
    alignItems: "center", gap: 12, padding: "16px 0",
  },
  bigSpinner: {
    width: 48, height: 48, borderRadius: "50%",
    border: "3px solid #1e1e30",
    borderTop: "3px solid #00d395",
    animation: "spin 0.8s linear infinite",
  },
  spinnerText: { fontSize: 12, color: "#555", fontFamily: "var(--font-mono)" },
  logBox: {
    background: "#06060e", borderRadius: 12, padding: 14,
    fontFamily: "var(--font-mono)", fontSize: 12, color: "#00d395",
    display: "flex", flexDirection: "column", gap: 7,
    minHeight: 80,
  },
  logLine: {},
  savingsBanner: {
    background: "linear-gradient(135deg, #00d39512, #00d39522)",
    border: "1px solid #00d39535",
    borderRadius: 14, padding: "18px 20px", textAlign: "center",
  },
  savingsLabel: { fontSize: 11, color: "#00d395", fontFamily: "var(--font-mono)", letterSpacing: 1 },
  savingsNum: { fontSize: 52, fontWeight: 800, color: "#00d395", lineHeight: 1.1 },
  savingsMsg: { fontSize: 12, color: "#00d395", opacity: 0.7, marginTop: 4 },
  priceRow: { display: "flex", alignItems: "center", gap: 8 },
  priceCol: { flex: 1, textAlign: "center" },
  priceLabel: { fontSize: 10, color: "#555", fontFamily: "var(--font-mono)", marginBottom: 4 },
  priceVal: { fontSize: 18, fontWeight: 700 },
  arrow: { fontSize: 18, color: "#2a2a3e" },
  confirmBox: {
    background: "#090912", borderRadius: 13,
    border: "1px solid #1e1e30", overflow: "hidden",
  },
  confirmRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "11px 15px", borderBottom: "1px solid #1a1a2e",
  },
  confirmKey: { fontSize: 12, color: "#555", fontFamily: "var(--font-mono)" },
  confirmVal: { fontSize: 13, fontWeight: 600 },
  successIcon: { fontSize: 54, textAlign: "center" },
  receiptCard: {
    background: "#090912",
    border: "1px solid #00d39530",
    borderRadius: 14, overflow: "hidden",
  },
  receiptHeader: {
    background: "#00d39512", padding: "10px 15px",
    fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: 2,
    color: "#00d395", textAlign: "center",
    borderBottom: "1px solid #00d39525",
  },
  receiptRow: {
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: "10px 15px", borderBottom: "1px solid #111120",
    fontSize: 12,
  },
  receiptKey: { color: "#555", fontFamily: "var(--font-mono)", fontSize: 10 },
  receiptVal: { fontWeight: 600 },
  receiptDivider: { height: 1, background: "#1e1e30" },
  txLink: {
    color: "#4a9eff", fontFamily: "var(--font-mono)",
    fontSize: 11, textDecoration: "none",
  },
  balanceRow: {
    display: "flex", justifyContent: "space-between",
    padding: "10px 4px", fontSize: 14,
  },
  footer: {
    padding: "14px 18px",
    borderTop: "1px solid #1a1a2e",
    background: "#0d0d1a",
    textAlign: "center",
    display: "flex", flexDirection: "column", gap: 8,
  },
  footerText: { fontSize: 10, color: "#333", fontFamily: "var(--font-mono)" },
  footerLinks: { display: "flex", justifyContent: "center", gap: 10, fontSize: 11 },
  footerLink: { color: "#444", textDecoration: "none" },
};
