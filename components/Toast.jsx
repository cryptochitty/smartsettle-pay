// ─── SmartSettle Pay — Toast Component ───────────────────────────────────────

import { useEffect, useState } from "react";

export default function Toast({ message, type = "info", onDone }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => {
      setVisible(false);
      setTimeout(onDone, 300);
    }, 3200);
    return () => clearTimeout(t);
  }, []);

  const bg =
    type === "success" ? "#00d395"
    : type === "error"  ? "#ff4b4b"
    : "#1a1a2e";

  const color = type === "info" ? "#e8e8f0" : "#000";

  return (
    <div
      style={{
        position: "fixed",
        top: 16,
        left: "50%",
        transform: `translateX(-50%) translateY(${visible ? 0 : -20}px)`,
        opacity: visible ? 1 : 0,
        transition: "all 0.3s ease",
        background: bg,
        color,
        borderRadius: 24,
        padding: "10px 22px",
        fontSize: 13,
        fontWeight: 600,
        fontFamily: "var(--font-mono)",
        whiteSpace: "nowrap",
        boxShadow: "0 4px 24px rgba(0,0,0,0.5)",
        zIndex: 9999,
        maxWidth: "90vw",
        textAlign: "center",
      }}
    >
      {message}
    </div>
  );
}
