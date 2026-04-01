import Head from "next/head";
import dynamic from "next/dynamic";

// Dynamic import prevents SSR issues with window.ethereum
const SmartSettlePay = dynamic(() => import("../components/SmartSettlePay"), {
  ssr: false,
  loading: () => (
    <div style={{
      minHeight: "100dvh", background: "#09090f",
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#00d395", fontFamily: "monospace", fontSize: 14,
    }}>
      Loading SmartSettle Pay…
    </div>
  ),
});

export default function MiniPayPage() {
  return (
    <>
      <Head>
        {/* ── Talent Protocol project verification ── */}
        <meta
          name="talentapp:project_verification"
          content="abbb56d449448e5cfe329e1793e0a478a4081186f6ebe281eac16a5f7d38054a1bea13701c9fb373784e05dc8b5d28254ba7f7075559f1da6f5fa8b3867a5b01"
        />

        {/* ── App meta ── */}
        <title>SmartSettle Pay — MiniPay</title>
        <meta name="description" content="AI-negotiated bill payments on Celo. Powered by MiniPay." />
        <meta name="application-name" content="SmartSettle Pay" />

        {/* ── Open Graph ── */}
        <meta property="og:title" content="SmartSettle Pay" />
        <meta property="og:description" content="Pay bills at the lowest price — automatically. AI negotiates on Celo." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://smartsettle-seven.vercel.app/minipay" />

        {/* ── MiniPay / PWA ── */}
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="SmartSettle Pay" />
      </Head>

      <SmartSettlePay />
    </>
  );
}
