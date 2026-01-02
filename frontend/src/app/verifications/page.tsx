"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:8000";

interface Task {
  task_id: string;
  status: string;
  result?: string;
  output_hash?: string;
  prompt_hash?: string;
  model_hash?: string;
  attestation?: Record<string, string>;
  agent_signature?: string;
  agent_public_key?: string;
  on_chain_tx?: string;
  created_at?: string;
}

/* ── SVG Icons ─────────────────────────────────────── */
const LinkIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const InboxIcon = ({ size = 36, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

const DocumentIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const ShieldIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const SearchIcon = ({ size = 16, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

const CheckCircleIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);

const XCircleIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="15" y1="9" x2="9" y2="15" />
    <line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const PenIcon = ({ size = 15, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const SpinnerIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="spin">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const ExternalLinkIcon = ({ size = 12, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </svg>
);

const CheckIcon = ({ size = 9 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export default function VerificationsPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Task | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState<{ verified: boolean; message: string } | null>(null);

  useEffect(() => {
    fetch(`${API}/tasks`)
      .then(r => r.json())
      .then(d => setTasks(d.tasks || []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, []);

  const handleVerify = async (taskId: string) => {
    setVerifying(true);
    setVerifyResult(null);
    try {
      const res = await fetch(`${API}/verify_result`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task_id: taskId }),
      });
      const data = await res.json();
      setVerifyResult({ verified: data.verified, message: data.message });
    } catch {
      setVerifyResult({ verified: false, message: "Verification request failed" });
    } finally {
      setVerifying(false);
    }
  };

  const completedTasks = tasks
    .map(t => ({ ...t, created_at: t.created_at || new Date().toISOString() }))
    .filter(t => t.status === "completed")
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "3rem 2rem" }}>

      {/* Page header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <LinkIcon size={20} color="#b91c1c" />
          <h1 style={{ fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
            On-Chain <span className="gradient-text">Verifications</span>
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          All verified execution proofs, cryptographically signed by the enclave and anchored to Sepolia.
        </p>
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: "5rem", color: "var(--text-secondary)" }}>
          <div className="spin" style={{ display: "inline-block", marginBottom: 16 }}>
            <LinkIcon size={28} color="rgba(185,28,28,0.5)" />
          </div>
          <p style={{ fontSize: "0.875rem" }}>Loading verification records...</p>
        </div>
      ) : completedTasks.length === 0 ? (
        <div className="glass" style={{ borderRadius: 18, padding: "4rem", textAlign: "center" }}>
          <div style={{ marginBottom: 16, display: "flex", justifyContent: "center", opacity: 0.4 }}>
            <InboxIcon size={40} color="var(--text-secondary)" />
          </div>
          <p style={{ fontWeight: 600, marginBottom: 8, fontSize: "1rem" }}>No verifications yet</p>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
            Submit a task on the{" "}
            <a href="/submit" style={{ color: "var(--accent-bright)", textDecoration: "none", fontWeight: 600 }}>
              Submit page
            </a>{" "}
            to see attestations here.
          </p>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: selected ? "1fr 1fr" : "1fr", gap: 20 }}>

          {/* Task list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {completedTasks.map(task => {
              const isSelected = selected?.task_id === task.task_id;
              return (
                <div
                  key={task.task_id}
                  className="glass card-hover"
                  onClick={() => { setSelected(task); setVerifyResult(null); }}
                  style={{
                    borderRadius: 14,
                    padding: "1.2rem 1.4rem",
                    cursor: "pointer",
                    border: isSelected
                      ? "1px solid rgba(185,28,28,0.5)"
                      : "1px solid rgba(255,255,255,0.06)",
                    boxShadow: isSelected ? "0 0 24px rgba(185,28,28,0.12)" : "none",
                    transition: "all 0.2s ease",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                    <span className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                      {task.task_id.slice(0, 13)}…
                    </span>
                    <div style={{ display: "flex", gap: 6 }}>
                      {task.on_chain_tx && (
                        <span className="badge-verified" style={{ background: "rgba(16,185,129,0.1)", color: "#10b981", border: "1px solid rgba(16,185,129,0.25)" }}>
                          <LinkIcon size={9} color="#10b981" />
                          Anchored
                        </span>
                      )}
                      <span className="badge-active">
                        <ShieldIcon size={9} color="var(--accent-bright)" />
                        TEE Verified
                      </span>
                    </div>
                  </div>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.55, marginBottom: 10 }}>
                    {task.result?.slice(0, 110)}…
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                      Hash: <span className="mono" style={{ color: "var(--accent-bright)" }}>{task.output_hash?.slice(0, 14)}…</span>
                    </span>
                    <span style={{ fontSize: "0.68rem", color: "var(--text-muted)" }}>
                      {new Date(task.created_at || "").toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detail panel */}
          {selected && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div className="glass gradient-border" style={{ borderRadius: 22, padding: "1.75rem", position: "relative", overflow: "hidden" }}>
                {/* BG accent */}
                <svg style={{ position: "absolute", top: 0, right: 0, pointerEvents: "none", opacity: 0.35 }} width="140" height="140" viewBox="0 0 140 140" fill="none">
                  <circle cx="140" cy="0" r="90" fill="none" stroke="rgba(185,28,28,0.1)" strokeWidth="50" />
                </svg>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", position: "relative" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <DocumentIcon size={15} color="#b91c1c" />
                    <p style={{ fontWeight: 700, fontSize: "0.95rem" }}>Attestation Detail</p>
                  </div>
                  {selected.on_chain_tx && (
                    <a
                      href={`https://sepolia.etherscan.io/tx/${selected.on_chain_tx}`}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: "0.75rem", color: "var(--accent-bright)",
                        textDecoration: "none",
                        display: "flex", alignItems: "center", gap: 5,
                        fontWeight: 600,
                      }}
                    >
                      Etherscan <ExternalLinkIcon size={11} color="var(--accent-bright)" />
                    </a>
                  )}
                </div>

                {selected.attestation && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: "1.5rem", position: "relative" }}>
                    {Object.entries(selected.attestation)
                      .filter(([k]) => !["enclave_signature", "enclave_public_key"].includes(k))
                      .map(([k, v]) => (
                        <div key={k}>
                          <p style={{ fontSize: "0.62rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 4 }}>
                            {k.replace(/_/g, " ")}
                          </p>
                          <p className="mono hash-block" style={{ fontSize: "0.73rem" }}>{v}</p>
                        </div>
                      ))}
                  </div>
                )}

                <button
                  className="btn-primary"
                  onClick={() => handleVerify(selected.task_id)}
                  disabled={verifying}
                  style={{ width: "100%", marginBottom: verifyResult ? 14 : 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, position: "relative" }}
                >
                  {verifying ? (
                    <><SpinnerIcon size={15} /> Verifying Signature...</>
                  ) : (
                    <><SearchIcon size={15} color="white" /> Verify Signature Cryptographically</>
                  )}
                </button>

                {verifyResult && (
                  <div style={{
                    padding: "1rem",
                    borderRadius: 10,
                    background: verifyResult.verified ? "rgba(16,185,129,0.08)" : "rgba(185,28,28,0.08)",
                    border: `1px solid ${verifyResult.verified ? "rgba(16,185,129,0.25)" : "rgba(185,28,28,0.25)"}`,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    justifyContent: "center",
                  }}>
                    {verifyResult.verified
                      ? <CheckCircleIcon size={18} color="#10b981" />
                      : <XCircleIcon size={18} color="var(--accent-bright)" />
                    }
                    <p style={{
                      fontWeight: 700,
                      color: verifyResult.verified ? "#10b981" : "var(--accent-bright)",
                      fontSize: "0.875rem",
                    }}>
                      {verifyResult.message}
                    </p>
                  </div>
                )}
              </div>

              {/* On-chain proof */}
              {selected.on_chain_tx && (
                <div className="glass" style={{
                  borderRadius: 14,
                  padding: "1.2rem",
                  borderLeft: "3px solid #10b981",
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                    <LinkIcon size={14} color="#10b981" />
                    <p style={{ fontWeight: 600, fontSize: "0.85rem" }}>On-Chain Proof Hash</p>
                  </div>
                  <p className="mono" style={{ fontSize: "0.7rem", color: "#10b981", wordBreak: "break-all" }}>
                    {selected.on_chain_tx}
                  </p>
                </div>
              )}

              {/* Signature */}
              {selected.agent_signature && (
                <div className="glass" style={{ borderRadius: 14, padding: "1.2rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
                    <PenIcon size={14} color="#b91c1c" />
                    <p style={{ fontWeight: 600, fontSize: "0.85rem" }}>Agent Signature</p>
                  </div>
                  <p className="mono" style={{ fontSize: "0.7rem", color: "var(--text-secondary)", wordBreak: "break-all" }}>
                    {selected.agent_signature}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </main>
  );
}
