import Head from "next/head";

export default function Privacy() {
  return (
    <>
      <Head>
        <title>Privacy Policy — SmartSettle Pay</title>
      </Head>
      <div style={s.root}>
        <a href="/minipay" style={s.back}>← Back</a>
        <h1 style={s.h1}>Privacy Policy</h1>
        <p style={s.date}>Last updated: April 2026</p>

        <section style={s.section}>
          <h2 style={s.h2}>1. Data We Collect</h2>
          <p style={s.p}>
            SmartSettle Pay collects: your connected wallet address (public blockchain data),
            invoice details you submit (provider name, amount), and optional Talent Protocol
            Builder Score (fetched with your consent after wallet connection).
          </p>
        </section>

        <section style={s.section}>
          <h2 style={s.h2}>2. How We Use Data</h2>
          <p style={s.p}>
            Wallet addresses are used solely to display your balance, submit bills, and fetch
            your Talent Protocol reputation score. Invoice data is sent to our AI negotiation
            backend to compute discounts. We do not sell or share your data with advertisers.
          </p>
        </section>

        <section style={s.section}>
          <h2 style={s.h2}>3. Blockchain Data</h2>
          <p style={s.p}>
            All on-chain transactions (bill submissions, payments, receipts) are permanently
            recorded on the Celo blockchain and are publicly visible. This is inherent to
            blockchain technology and not controlled by SmartSettle Pay.
          </p>
        </section>

        <section style={s.section}>
          <h2 style={s.h2}>4. Third-Party Services</h2>
          <p style={s.p}>
            We integrate with: Celo blockchain (transactions), Talent Protocol API (Builder Score
            lookup by wallet address), and our AI backend on Render (negotiation computation).
            Each service has its own privacy policy.
          </p>
        </section>

        <section style={s.section}>
          <h2 style={s.h2}>5. Data Retention</h2>
          <p style={s.p}>
            We do not maintain a user database. Session data is held in your browser memory only.
            On-chain receipt data is stored on the Celo blockchain indefinitely (by design).
          </p>
        </section>

        <section style={s.section}>
          <h2 style={s.h2}>6. Contact</h2>
          <p style={s.p}>
            Privacy questions via Telegram:{" "}
            <a href="https://t.me/+CcWpzwImJeA3YTVl" target="_blank" rel="noreferrer" style={{ color: "#00d395" }}>
              t.me/+CcWpzwImJeA3YTVl
            </a>
          </p>
        </section>
      </div>
    </>
  );
}

const s = {
  root: {
    maxWidth: 480, margin: "0 auto",
    padding: "24px 20px",
    background: "#09090f", minHeight: "100dvh",
    color: "#c8c8d8", fontFamily: "system-ui, sans-serif",
  },
  back: { color: "#00d395", textDecoration: "none", fontSize: 13 },
  h1: { fontSize: 22, fontWeight: 800, color: "#e8e8f0", margin: "16px 0 4px" },
  date: { fontSize: 11, color: "#555", marginBottom: 24 },
  section: { marginBottom: 20 },
  h2: { fontSize: 15, fontWeight: 700, color: "#e8e8f0", marginBottom: 8 },
  p: { fontSize: 13, lineHeight: 1.7, color: "#888", margin: 0 },
};
