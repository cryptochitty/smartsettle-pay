// ─── SmartSettle Pay — StepBar Component ─────────────────────────────────────

const STEPS = ["Upload", "Negotiate", "Approve", "Pay", "Receipt"];

export default function StepBar({ current }) {
  return (
    <div style={s.bar}>
      {STEPS.map((label, i) => (
        <div key={label} style={s.item}>
          <div
            style={{
              ...s.dot,
              background: i < current ? "#00d395" : i === current ? "#0f0f1e" : "#0f0f1e",
              border: `2px solid ${i <= current ? "#00d395" : "#2a2a3e"}`,
              color: i < current ? "#000" : i === current ? "#00d395" : "#333",
            }}
          >
            {i < current ? "✓" : i + 1}
          </div>
          {i < STEPS.length - 1 && (
            <div style={{ ...s.line, background: i < current ? "#00d395" : "#1e1e30" }} />
          )}
          <div style={{ ...s.label, color: i <= current ? "#00d395" : "#444" }}>
            {label}
          </div>
        </div>
      ))}
    </div>
  );
}

const s = {
  bar: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    padding: "14px 20px 6px",
    background: "#0d0d1a",
    borderBottom: "1px solid #1a1a2e",
    position: "relative",
  },
  item: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    flex: 1,
    position: "relative",
  },
  dot: {
    width: 26,
    height: 26,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 10,
    fontWeight: 700,
    fontFamily: "var(--font-mono)",
    transition: "all 0.4s",
    zIndex: 1,
  },
  line: {
    position: "absolute",
    top: 13,
    left: "50%",
    width: "100%",
    height: 2,
    transition: "background 0.4s",
    zIndex: 0,
  },
  label: {
    fontSize: 9,
    fontFamily: "var(--font-mono)",
    letterSpacing: 0.5,
    marginTop: 4,
    transition: "color 0.4s",
  },
};
