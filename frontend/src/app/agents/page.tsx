"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface AgentInfo {
  agent_id: string;
  public_key: string;
  model: string;
  total_tasks: number;
  completed_tasks: number;
}

/* ── SVG Icons ─────────────────────────────────────── */
const CpuIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
  </svg>
);

const ShieldIcon = ({ size = 28, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const KeyIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="M21 2 11.5 11.5" />
    <path d="M15 6l2 2" />
    <path d="M18 3l2 2" />
  </svg>
);

const BarChartIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6"  y1="20" x2="6"  y2="14" />
    <line x1="2"  y1="20" x2="22" y2="20" />
  </svg>
);

const CheckCircleIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const TrendingUpIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
    <polyline points="17 6 23 6 23 12" />
  </svg>
);

const LockIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const AlertTriangleIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const CheckIcon = ({ size = 12 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ── Decorative SVG for the page header ─────────────── */
const AgentBadgeSVG = () => (
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" rx="18" fill="rgba(185,28,28,0.1)" />
    <rect x="0.5" y="0.5" width="63" height="63" rx="17.5" stroke="rgba(185,28,28,0.35)" />
    {/* Circuit paths */}
    <line x1="12" y1="32" x2="20" y2="32" stroke="rgba(185,28,28,0.4)" strokeWidth="1.5" />
    <line x1="44" y1="32" x2="52" y2="32" stroke="rgba(185,28,28,0.4)" strokeWidth="1.5" />
    <line x1="32" y1="12" x2="32" y2="20" stroke="rgba(185,28,28,0.4)" strokeWidth="1.5" />
    <line x1="32" y1="44" x2="32" y2="52" stroke="rgba(185,28,28,0.4)" strokeWidth="1.5" />
    {/* CPU icon center */}
    <rect x="22" y="22" width="20" height="20" rx="3" stroke="#b91c1c" strokeWidth="1.5" fill="rgba(185,28,28,0.08)" />
    <rect x="27" y="27" width="10" height="10" rx="1" fill="rgba(185,28,28,0.25)" stroke="#b91c1c" strokeWidth="1" />
    <circle cx="32" cy="32" r="2" fill="#b91c1c" />
  </svg>
);

export default function AgentsPage() {
  const [agent, setAgent] = useState<AgentInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/agent_info`)
      .then(r => r.json())
      .then(setAgent)
      .catch(() => null)
      .finally(() => setLoading(false));
  }, []);

  const successRate = agent
    ? agent.total_tasks > 0
      ? Math.round((agent.completed_tasks / agent.total_tasks) * 100)
      : 100
    : 0;

  const statItems = agent
    ? [
        { label: "Total Tasks",   value: agent.total_tasks,   Icon: BarChartIcon },
        { label: "Completed",     value: agent.completed_tasks, Icon: CheckCircleIcon },
        { label: "Success Rate",  value: `${successRate}%`,   Icon: TrendingUpIcon },
      ]
    : [];

  const securityProps = [
    { label: "Signature Scheme",  value: "Ed25519 (EdDSA)",                           status: "verified" },
    { label: "Key Generation",    value: "Sealed inside simulated TEE enclave",         status: "verified" },
    { label: "Attestation Method",value: "SHA-256 commitment with enclave signature",   status: "verified" },
    { label: "TEE Enclave Type",  value: "Simulated (SGX-compatible interface)",        status: "pending" },
  ];

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "3rem 2rem" }}>

      {/* Page header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <CpuIcon size={20} color="#b91c1c" />
          <h1 style={{ fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
            Agent <span className="gradient-text">Registry</span>
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Active Aegis agents and their cryptographic identities.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "5rem", color: "var(--text-secondary)" }}>
          <div className="spin" style={{ display: "inline-block", marginBottom: 16 }}>
            <CpuIcon size={28} color="rgba(185,28,28,0.5)" />
          </div>
          <p style={{ fontSize: "0.875rem" }}>Fetching agent data from enclave...</p>
        </div>
      ) : agent ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Agent card */}
          <div className="glass gradient-border" style={{ borderRadius: 22, padding: "2rem", position: "relative", overflow: "hidden" }}>
            {/* Bg accent */}
            <svg style={{ position: "absolute", top: 0, right: 0, pointerEvents: "none", opacity: 0.5 }} width="180" height="180" viewBox="0 0 180 180" fill="none">
              <circle cx="180" cy="0" r="120" fill="none" stroke="rgba(185,28,28,0.08)" strokeWidth="60" />
            </svg>

            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "2rem", flexWrap: "wrap", gap: 16, position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <AgentBadgeSVG />
                <div>
                  <div style={{ fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.01em" }}>{agent.agent_id}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: 4 }}>
                    Model: <span style={{ color: "var(--text-primary)", fontWeight: 500 }}>{agent.model}</span>
                  </div>
                </div>
              </div>
              <span className="badge-active">
                <svg width="6" height="6" viewBox="0 0 6 6"><circle cx="3" cy="3" r="3" fill="#ef4444"/></svg>
                Active
              </span>
            </div>

            {/* Stats row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12, marginBottom: "2rem" }}>
              {statItems.map(s => (
                <div key={s.label} style={{
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderRadius: 12,
                  padding: "1.1rem",
                  textAlign: "center",
                }}>
                  <div style={{ marginBottom: 8, display: "flex", justifyContent: "center" }}>
                    <s.Icon size={18} color="#b91c1c" />
                  </div>
                  <div style={{ fontWeight: 800, fontSize: "1.5rem", letterSpacing: "-0.02em" }}>{s.value}</div>
                  <div style={{ color: "var(--text-secondary)", fontSize: "0.72rem", marginTop: 4, letterSpacing: "0.03em" }}>{s.label}</div>
                </div>
              ))}
            </div>

            {/* Success rate bar */}
            <div style={{ marginBottom: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, fontSize: "0.75rem" }}>
                <span style={{ color: "var(--text-secondary)", fontWeight: 600 }}>Execution Success Rate</span>
                <span style={{ color: "var(--accent-bright)", fontWeight: 700 }}>{successRate}%</span>
              </div>
              <div style={{ height: 4, background: "rgba(255,255,255,0.06)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{
                  height: "100%",
                  width: `${successRate}%`,
                  background: "linear-gradient(90deg, #7f1d1d, #b91c1c, #ef4444)",
                  borderRadius: 2,
                  transition: "width 0.6s ease",
                }} />
              </div>
            </div>

            {/* Public Key */}
            <div style={{ background: "rgba(0,0,0,0.35)", borderRadius: 10, padding: "1rem 1.25rem", border: "1px solid rgba(255,255,255,0.05)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                <KeyIcon size={13} color="var(--text-secondary)" />
                <p style={{ fontSize: "0.7rem", color: "var(--text-secondary)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Ed25519 Public Key — On-Chain Identity
                </p>
              </div>
              <p className="mono hash-block" style={{ fontSize: "0.78rem", wordBreak: "break-all" }}>
                {agent.public_key}
              </p>
            </div>
          </div>

          {/* Security properties */}
          <div className="glass" style={{ borderRadius: 18, padding: "1.75rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1.4rem" }}>
              <LockIcon size={15} color="#b91c1c" />
              <p style={{ fontWeight: 700, fontSize: "0.95rem" }}>Security Properties</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
              {securityProps.map(({ label, value, status }, i) => (
                <div key={label} style={{
                  display: "flex", alignItems: "center", gap: 16,
                  padding: "0.85rem 0",
                  borderBottom: i < securityProps.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none",
                }}>
                  <span style={{ flex: 1, fontWeight: 600, fontSize: "0.85rem" }}>{label}</span>
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem", flex: 2 }}>{value}</span>
                  <span className={status === "verified" ? "badge-verified" : "badge-pending"}>
                    {status === "verified"
                      ? <><CheckIcon size={9} /> Verified</>
                      : "Simulated"
                    }
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="glass" style={{ borderRadius: 18, padding: "3rem", textAlign: "center" }}>
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "center" }}>
            <AlertTriangleIcon size={28} color="var(--accent-amber)" />
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
            Unable to fetch agent info. Is the backend running?
          </p>
        </div>
      )}
    </main>
  );
}
