"use client";

import Link from "next/link";

/* ── SVG Icons ──────────────────────────────────────── */
const LockIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const PenIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const ChainIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const CpuIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
  </svg>
);

const ShieldIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const KeyIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="7.5" cy="15.5" r="5.5" />
    <path d="M21 2 11.5 11.5" />
    <path d="M15 6l2 2" />
    <path d="M18 3l2 2" />
  </svg>
);

const HashIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="9" x2="20" y2="9" />
    <line x1="4" y1="15" x2="20" y2="15" />
    <line x1="10" y1="3" x2="8" y2="21" />
    <line x1="16" y1="3" x2="14" y2="21" />
  </svg>
);

const ScrollIcon = ({ size = 22, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const ArrowRightIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const ChevronIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

/* ── Data ──────────────────────────────────────────── */
const features = [
  {
    Icon: LockIcon,
    title: "Confidential Execution",
    desc: "Tasks run inside a simulated TEE — inputs are never exposed in plaintext outside the enclave.",
    color: "#b91c1c",
  },
  {
    Icon: PenIcon,
    title: "Cryptographic Attestation",
    desc: "Every output is signed with an Ed25519 key sealed inside the enclave, producing a verifiable proof.",
    color: "#7f1d1d",
  },
  {
    Icon: ChainIcon,
    title: "On-Chain Verification",
    desc: "Attestation proofs are anchored to the blockchain, creating an immutable audit trail.",
    color: "#b91c1c",
  },
  {
    Icon: CpuIcon,
    title: "Autonomous AI Agents",
    desc: "Agents have decentralized identities with on-chain reputation and execution history.",
    color: "#7f1d1d",
  },
];

const stats = [
  { label: "Secure Enclave", value: "TEE v1.0",   Icon: ShieldIcon },
  { label: "Signature Scheme", value: "Ed25519",   Icon: KeyIcon },
  { label: "Hash Function",  value: "SHA-256",     Icon: HashIcon },
  { label: "Smart Contracts", value: "3 Deployed", Icon: ScrollIcon },
];

const flowSteps: { label: string; Icon?: typeof LockIcon }[] = [
  { label: "Encrypt Prompt",  Icon: LockIcon },
  { label: "TEE Enclave",     Icon: ShieldIcon },
  { label: "AI Inference",    Icon: CpuIcon },
  { label: "Sign Output",     Icon: PenIcon },
  { label: "Anchor On-Chain", Icon: ChainIcon },
];

/* ── Decorative SVG bar ───────────────────────────── */
const DecorativeLine = () => (
  <svg width="100%" height="1" viewBox="0 0 1200 1" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%"   stopColor="transparent" />
        <stop offset="30%"  stopColor="rgba(185,28,28,0.4)" />
        <stop offset="70%"  stopColor="rgba(185,28,28,0.4)" />
        <stop offset="100%" stopColor="transparent" />
      </linearGradient>
    </defs>
    <rect width="1200" height="1" fill="url(#line-grad)" />
  </svg>
);

/* ── Corner ornaments ─────────────────────────────── */
const CornerOrnament = () => (
  <svg width="60" height="60" viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", top: 0, right: 0, opacity: 0.35 }}>
    <path d="M60 0 L60 60 L0 0 Z" fill="rgba(185,28,28,0.15)" />
    <path d="M60 0 L60 40" stroke="rgba(185,28,28,0.5)" strokeWidth="1" />
    <path d="M60 0 L20 0" stroke="rgba(185,28,28,0.5)" strokeWidth="1" />
  </svg>
);

/* ── Arrow separator for flow ─────────────────────── */
const FlowArrow = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="rgba(115,115,115,0.6)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

/* ── Page ───────────────────────────────────────────── */
export default function HomePage() {
  return (
    <main style={{ maxWidth: 1280, margin: "0 auto", padding: "4rem 2rem" }}>

      {/* Hero ───────────────────────────────────────── */}
      <div style={{ textAlign: "center", marginBottom: "6rem" }}>

        {/* Tag pill */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 8,
          padding: "0.4rem 1.1rem",
          background: "rgba(185,28,28,0.08)",
          border: "1px solid rgba(185,28,28,0.25)",
          borderRadius: 999,
          fontSize: "0.72rem",
          color: "var(--accent-bright)",
          fontWeight: 600,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
          marginBottom: "2.5rem",
        }}>
          <span className="pulse-dot" style={{ display: "inline-block" }}>
            <svg width="7" height="7" viewBox="0 0 7 7"><circle cx="3.5" cy="3.5" r="3.5" fill="#b91c1c"/></svg>
          </span>
          Hackathon Prototype · NDAI Research Model
        </div>

        <h1 style={{
          fontSize: "clamp(2.6rem, 6vw, 4.8rem)",
          fontWeight: 800,
          lineHeight: 1.08,
          letterSpacing: "-0.035em",
          marginBottom: "1.5rem",
        }}>
          <span className="gradient-text">Verifiable Confidential</span>
          <br />AI Agent Execution
        </h1>

        <p style={{
          fontSize: "1.05rem",
          color: "var(--text-secondary)",
          maxWidth: 580,
          margin: "0 auto 3rem",
          lineHeight: 1.75,
        }}>
          Submit sensitive computations to autonomous AI agents that execute inside trusted enclaves, sign their outputs, and anchor cryptographic proofs on-chain.
        </p>

        <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
          <Link href="/submit">
            <button className="btn-primary" style={{ fontSize: "0.95rem", padding: "0.9rem 2.4rem", display: "inline-flex", alignItems: "center", gap: 8 }}>
              Submit Task
              <ChevronIcon />
            </button>
          </Link>
          <Link href="/verifications">
            <button className="btn-ghost" style={{ fontSize: "0.95rem" }}>
              View Proofs
              <ArrowRightIcon size={14} />
            </button>
          </Link>
        </div>
      </div>

      <DecorativeLine />

      {/* Stats bar ─────────────────────────────────── */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
        gap: 16,
        margin: "3.5rem 0",
      }}>
        {stats.map(s => (
          <div key={s.label} className="glass card-hover gradient-border" style={{
            borderRadius: 14,
            padding: "1.4rem 1.6rem",
            display: "flex",
            flexDirection: "column",
            gap: 8,
            position: "relative",
            overflow: "hidden",
          }}>
            <CornerOrnament />
            <div style={{
              width: 38, height: 38,
              borderRadius: 10,
              background: "rgba(185,28,28,0.12)",
              border: "1px solid rgba(185,28,28,0.25)",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              <s.Icon size={18} color="#b91c1c" />
            </div>
            <span style={{ fontWeight: 700, fontSize: "1.1rem", letterSpacing: "-0.01em" }}>{s.value}</span>
            <span style={{ color: "var(--text-secondary)", fontSize: "0.78rem", letterSpacing: "0.02em" }}>{s.label}</span>
          </div>
        ))}
      </div>

      <DecorativeLine />

      {/* Features ──────────────────────────────────── */}
      <div style={{ margin: "5rem 0" }}>
        <h2 style={{
          textAlign: "center",
          fontWeight: 700,
          fontSize: "1.7rem",
          letterSpacing: "-0.02em",
          marginBottom: "0.6rem",
        }}>
          How it Works
        </h2>
        <p style={{ textAlign: "center", color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "3rem" }}>
          Four cryptographic pillars that guarantee execution integrity.
        </p>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 20,
        }}>
          {features.map((f, i) => (
            <div key={i} className="glass card-hover" style={{
              borderRadius: 18,
              padding: "2rem",
              position: "relative",
              overflow: "hidden",
              border: "1px solid rgba(255,255,255,0.06)",
            }}>
              {/* Subtle number */}
              <div style={{
                position: "absolute", top: 16, right: 20,
                fontSize: "4rem", fontWeight: 900,
                color: "rgba(185,28,28,0.06)",
                lineHeight: 1,
                userSelect: "none",
              }}>{String(i + 1).padStart(2, "0")}</div>

              <div style={{
                width: 48, height: 48, borderRadius: 12,
                background: `rgba(185,28,28,0.10)`,
                border: `1px solid rgba(185,28,28,0.28)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                marginBottom: "1.2rem",
              }}>
                <f.Icon size={20} color="#b91c1c" />
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 10, fontSize: "1rem", letterSpacing: "-0.01em" }}>{f.title}</h3>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.65, fontSize: "0.875rem" }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Execution Flow ─────────────────────────────── */}
      <div className="glass gradient-border" style={{ borderRadius: 20, padding: "2.5rem", position: "relative", overflow: "hidden" }}>
        {/* Background diagonal accent */}
        <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }} xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="flow-bg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(185,28,28,0.06)" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#flow-bg)" />
        </svg>

        <h2 style={{ fontWeight: 700, marginBottom: "0.5rem", letterSpacing: "-0.02em", position: "relative" }}>
          Execution Flow
        </h2>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.85rem", marginBottom: "2rem", position: "relative" }}>
          End-to-end confidential pipeline from prompt to on-chain proof.
        </p>

        <div style={{
          display: "flex", alignItems: "center", justifyContent: "flex-start",
          gap: 10, flexWrap: "wrap", position: "relative",
        }}>
          {flowSteps.map((step, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                background: "rgba(26,10,10,0.7)",
                border: "1px solid rgba(185,28,28,0.28)",
                borderRadius: 10,
                padding: "0.7rem 1.1rem",
                fontSize: "0.82rem",
                fontWeight: 600,
                display: "flex", alignItems: "center", gap: 8,
                color: "var(--text-primary)",
                letterSpacing: "0.01em",
              }}>
                {step.Icon && <step.Icon size={15} color="#b91c1c" />}
                {step.label}
              </div>
              {i < flowSteps.length - 1 && <FlowArrow />}
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
