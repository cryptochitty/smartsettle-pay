// ─── SmartSettle Pay — TalentGate Component ──────────────────────────────────
// Fetches and displays Talent Protocol Builder Score for connected wallet
// Emits score via onVerified so parent can apply discount boosts

import { useState, useEffect } from "react";
import { TALENT_TIERS, getTalentTier } from "../lib/constants";

export default function TalentGate({ address, onVerified }) {
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!address) return;
    setPassport(null);
    setError(null);
    fetchPassport(address);
  }, [address]);

  async function fetchPassport(wallet) {
    setLoading(true);
    try {
      const res = await fetch(`/api/talent?wallet=${wallet}`);
      if (!res.ok) throw new Error("No Talent Passport found");
      const data = await res.json();
      const p = data.passport || data.passports?.[0] || null;
      if (!p) throw new Error("No passport for this wallet");
      setPassport(p);
      onVerified?.(p.score || 0);
    } catch (e) {
      setError(e.message);
      onVerified?.(0);
    } finally {
      setLoading(false);
    }
  }

  if (!address) return null;

  if (loading) {
    return (
      <div style={s.card}>
        <div style={s.row}>
          <span style={s.spinner} />
          <span style={s.muted}>Checking Talent Passport…</span>
        </div>
      </div>
    );
  }

  if (error || !passport) {
    return (
      <div style={s.card}>
        <div style={s.row}>
          <span style={{ fontSize: 22 }}>🎫</span>
          <div>
            <div style={s.noTitle}>No Talent Passport</div>
            <div style={s.noSub}>
              <a href="https://www.talentprotocol.com" target="_blank" rel="noreferrer" style={s.link}>
                Create one free →
              </a>{" "}
              to unlock builder discounts
            </div>
          </div>
        </div>
      </div>
    );
  }

  const score = passport.score || 0;
  const tier = getTalentTier(score);
  const human = passport.human_checkmark;
  const profile = passport.passport_profile || {};
  const boost = tier.discountBoost;

  return (
    <div style={{ ...s.card, borderColor: tier.color + "50" }}>
      <div style={s.headerRow} onClick={() => setExpanded(!expanded)}>
        <div style={s.left}>
          <span style={{ ...s.tierBadge, background: tier.color + "18", color: tier.color }}>
            {tier.emoji} {tier.label}
          </span>
          {human && <span style={s.humanBadge}>✔ Human</span>}
        </div>
        <div style={s.right}>
          <div style={{ ...s.scoreRing, borderColor: tier.color }}>
            <span style={{ ...s.scoreNum, color: tier.color }}>{score}</span>
            <span style={s.scoreLbl}>score</span>
          </div>
          <span style={s.chevron}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {boost > 0 && (
        <div style={s.boostBanner}>
          🎁 Builder bonus: extra <strong>+{(boost * 100).toFixed(0)}%</strong> discount applied
        </div>
      )}

      {expanded && (
        <div style={s.details}>
          {profile.display_name && (
            <div style={s.dRow}>
              <span style={s.dLabel}>Name</span>
              <span>{profile.display_name}</span>
            </div>
          )}
          <div style={s.dRow}>
            <span style={s.dLabel}>Identity</span>
            <span>{passport.identity_score ?? "—"}</span>
          </div>
          <div style={s.dRow}>
            <span style={s.dLabel}>Activity</span>
            <span>{passport.activity_score ?? "—"}</span>
          </div>
          <div style={s.dRow}>
            <span style={s.dLabel}>Skills</span>
            <span>{passport.skills_score ?? "—"}</span>
          </div>
          {profile.location && (
            <div style={s.dRow}>
              <span style={s.dLabel}>Location</span>
              <span>{profile.location}</span>
            </div>
          )}
          <a
            href={`https://passport.talentprotocol.com/profile/${passport.passport_id}`}
            target="_blank"
            rel="noreferrer"
            style={s.link}
          >
            View full Talent Passport ↗
          </a>
        </div>
      )}
    </div>
  );
}

const s = {
  card: {
    background: "#0f0f1e",
    border: "1px solid #1e1e30",
    borderRadius: 14,
    padding: "12px 14px",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    transition: "border-color 0.3s",
  },
  row: { display: "flex", alignItems: "center", gap: 10 },
  spinner: {
    display: "inline-block",
    width: 14,
    height: 14,
    borderRadius: "50%",
    border: "2px solid #2a2a3e",
    borderTop: "2px solid #00d395",
    animation: "spin 0.7s linear infinite",
  },
  muted: { fontSize: 12, color: "#666", fontFamily: "var(--font-mono)" },
  noTitle: { fontSize: 13, fontWeight: 700 },
  noSub: { fontSize: 11, color: "#666", marginTop: 2 },
  link: { color: "#00d395", fontSize: 12, textDecoration: "none", fontFamily: "var(--font-mono)" },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    cursor: "pointer",
  },
  left: { display: "flex", alignItems: "center", gap: 8 },
  right: { display: "flex", alignItems: "center", gap: 8 },
  tierBadge: {
    borderRadius: 20,
    padding: "4px 10px",
    fontSize: 12,
    fontWeight: 700,
  },
  humanBadge: {
    background: "#00d39515",
    color: "#00d395",
    borderRadius: 20,
    padding: "3px 9px",
    fontSize: 10,
    fontFamily: "var(--font-mono)",
  },
  scoreRing: {
    width: 46,
    height: 46,
    borderRadius: "50%",
    border: "2px solid",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  scoreNum: { fontSize: 15, fontWeight: 800, lineHeight: 1 },
  scoreLbl: { fontSize: 8, color: "#555", fontFamily: "var(--font-mono)" },
  chevron: { fontSize: 9, color: "#444" },
  boostBanner: {
    background: "#00d39510",
    border: "1px solid #00d39525",
    borderRadius: 10,
    padding: "7px 11px",
    fontSize: 12,
    color: "#00d395",
  },
  details: {
    borderTop: "1px solid #1e1e30",
    paddingTop: 10,
    display: "flex",
    flexDirection: "column",
    gap: 8,
  },
  dRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: 12,
  },
  dLabel: { color: "#555", fontFamily: "var(--font-mono)", fontSize: 10 },
};
