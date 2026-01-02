import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aegis Protocol — Verifiable Confidential AI",
  description:
    "Confidential AI agent execution with cryptographic attestations, simulated TEE, and on-chain verification.",
};

/* ── Inline SVG icon set ─────────────────────────────── */
const ShieldIcon = () => (
  <svg width="18" height="20" viewBox="0 0 18 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M9 1L1.5 4V9.5C1.5 13.64 4.74 17.52 9 19C13.26 17.52 16.5 13.64 16.5 9.5V4L9 1Z"
      fill="url(#shield-grad)"
      stroke="rgba(185,28,28,0.6)"
      strokeWidth="1"
    />
    <path d="M6.5 10L8 11.5L11.5 8" stroke="#f5f5f5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <defs>
      <linearGradient id="shield-grad" x1="1.5" y1="1" x2="16.5" y2="19" gradientUnits="userSpaceOnUse">
        <stop stopColor="#b91c1c" />
        <stop offset="1" stopColor="#7f1d1d" />
      </linearGradient>
    </defs>
  </svg>
);

const EnclaveIcon = () => (
  <svg width="8" height="8" viewBox="0 0 8 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="4" cy="4" r="4" fill="#b91c1c" />
    <circle cx="4" cy="4" r="2" fill="#ef4444" />
  </svg>
);

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div style={{ position: "relative", zIndex: 1 }}>
          <Nav />
          {children}
        </div>
      </body>
    </html>
  );
}

function Nav() {
  return (
    <nav
      className="glass"
      style={{
        position: "sticky",
        top: 0,
        zIndex: 50,
        borderBottom: "1px solid rgba(255,255,255,0.06)",
        padding: "0 2rem",
      }}
    >
      <div
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
        }}
      >
        {/* Logo */}
        <a href="/" style={{ display: "flex", alignItems: "center", gap: 12, textDecoration: "none" }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: "linear-gradient(135deg, #1a0a0a, #2d1010)",
              border: "1px solid rgba(185,28,28,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 18px rgba(185,28,28,0.3)",
            }}
          >
            <ShieldIcon />
          </div>
          <span style={{ fontWeight: 800, fontSize: "1.1rem", letterSpacing: "-0.02em" }}>
            <span className="gradient-text">Aegis</span>{" "}
            <span style={{ color: "var(--text-secondary)", fontWeight: 400 }}>Protocol</span>
          </span>
        </a>

        {/* Nav links */}
        <div style={{ display: "flex", gap: 4 }}>
          {[
            { label: "Submit", href: "/submit" },
            { label: "Agents", href: "/agents" },
            { label: "Verifications", href: "/verifications" },
          ].map(({ label, href }) => (
            <a key={label} href={href} className="nav-link">
              {label}
            </a>
          ))}
        </div>

        {/* Status indicator */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span className="pulse-dot" style={{ display: "inline-block" }}>
            <EnclaveIcon />
          </span>
          <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", letterSpacing: "0.02em" }}>
            Enclave Active
          </span>
        </div>
      </div>
    </nav>
  );
}
