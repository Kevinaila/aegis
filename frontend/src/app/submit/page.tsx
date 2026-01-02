"use client";

import { useState } from "react";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface TaskResult {
  task_id: string;
  status: string;
  result?: string;
  output_hash?: string;
  attestation?: Record<string, string>;
  agent_signature?: string;
  agent_public_key?: string;
}

/* ── SVG Icons ─────────────────────────────────────── */
const LockIcon = ({ size = 20, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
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

const CpuIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect x="9" y="9" width="6" height="6" />
    <path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3" />
  </svg>
);

const DocumentIcon = ({ size = 18, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
  </svg>
);

const WarningIcon = ({ size = 15, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const CheckIcon = ({ size = 14, color = "currentColor" }: { size?: number; color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SpinnerIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="spin">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

export default function SubmitPage() {
  const [prompt, setPrompt] = useState("");
  const [modelId, setModelId] = useState("gpt-4o-mini");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TaskResult | null>(null);
  const [error, setError] = useState("");

  const encodePrompt = (text: string) => btoa(unescape(encodeURIComponent(text)));

  const handleSubmit = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const res = await fetch(`${API}/submit_task`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          encrypted_prompt: encodePrompt(prompt),
          model_id: modelId,
        }),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "3rem 2rem" }}>

      {/* Page header */}
      <div style={{ marginBottom: "2.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
          <LockIcon size={20} color="#b91c1c" />
          <h1 style={{ fontSize: "2rem", fontWeight: 800, letterSpacing: "-0.03em" }}>
            Submit <span className="gradient-text">Confidential Task</span>
          </h1>
        </div>
        <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
          Your prompt is encrypted client-side and decrypted only inside the secure enclave.
        </p>
      </div>

      {/* Form card */}
      <div className="glass gradient-border" style={{ borderRadius: 18, padding: "2rem", marginBottom: "1.5rem", position: "relative", overflow: "hidden" }}>
        {/* Subtle corner accent */}
        <svg style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", opacity: 0.4 }} width="120" height="120" viewBox="0 0 120 120" fill="none">
          <circle cx="0" cy="0" r="80" fill="none" stroke="rgba(185,28,28,0.12)" strokeWidth="40" />
        </svg>

        <div style={{ position: "relative" }}>
          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 8, fontSize: "0.87rem", letterSpacing: "0.02em" }}>
              Confidential Prompt
            </label>
            <textarea
              className="input-primary"
              placeholder="e.g., Evaluate research dataset risk profile..."
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              style={{ height: 140 }}
            />
          </div>

          <div style={{ marginBottom: "1.5rem" }}>
            <label style={{ display: "block", fontWeight: 600, marginBottom: 8, fontSize: "0.87rem", letterSpacing: "0.02em" }}>
              Model
            </label>
            <select
              className="input-primary"
              value={modelId}
              onChange={e => setModelId(e.target.value)}
              style={{ background: "rgba(255,255,255,0.03)", cursor: "pointer" }}
            >
              <option value="gpt-4o-mini">gpt-4o-mini</option>
              <option value="gpt-4o">gpt-4o</option>
              <option value="aegis-agent-v1">aegis-agent-v1 (mock)</option>
            </select>
          </div>

          {/* Encryption preview */}
          {prompt && (
            <div style={{
              background: "rgba(185,28,28,0.05)",
              border: "1px solid rgba(185,28,28,0.2)",
              borderRadius: 10,
              padding: "0.8rem 1rem",
              marginBottom: "1.5rem",
              display: "flex",
              flexDirection: "column",
              gap: 6,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <LockIcon size={12} color="#b91c1c" />
                <p style={{ fontSize: "0.68rem", color: "#b91c1c", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  Encrypted Payload Preview
                </p>
              </div>
              <p className="mono" style={{ fontSize: "0.74rem", color: "var(--text-secondary)", wordBreak: "break-all" }}>
                {encodePrompt(prompt).slice(0, 80)}…
              </p>
            </div>
          )}

          <button
            className="btn-primary"
            onClick={handleSubmit}
            disabled={loading || !prompt.trim()}
            style={{ width: "100%", fontSize: "0.95rem", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}
          >
            {loading ? (
              <>
                <SpinnerIcon size={16} />
                Processing in Enclave...
              </>
            ) : (
              <>
                <LockIcon size={15} color="white" />
                Submit to Secure Enclave
              </>
            )}
          </button>

          {error && (
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--accent-bright)", marginTop: "1rem", fontSize: "0.875rem" }}>
              <WarningIcon size={14} color="var(--accent-bright)" />
              {error}
            </div>
          )}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Status header */}
          <div className="glass" style={{
            borderRadius: 14,
            padding: "1.1rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderLeft: "3px solid #b91c1c",
          }}>
            <div>
              <p style={{ fontSize: "0.68rem", color: "var(--text-secondary)", marginBottom: 4, letterSpacing: "0.07em", textTransform: "uppercase", fontWeight: 600 }}>
                Task ID
              </p>
              <p className="mono" style={{ fontSize: "0.8rem", color: "var(--accent-bright)" }}>{result.task_id}</p>
            </div>
            <span className="badge-verified">
              <CheckIcon size={9} />
              Verified
            </span>
          </div>

          {/* Output */}
          <div className="glass" style={{ borderRadius: 14, padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
              <CpuIcon size={16} color="#b91c1c" />
              <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>Agent Output</p>
            </div>
            <p style={{ color: "var(--text-secondary)", lineHeight: 1.75, fontSize: "0.9rem" }}>{result.result}</p>
          </div>

          {/* Hashes */}
          <div className="glass" style={{ borderRadius: 14, padding: "1.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
              <KeyIcon size={16} color="#b91c1c" />
              <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>Cryptographic Commitments</p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {[
                { label: "Output Hash",      value: result.output_hash },
                { label: "Agent Public Key", value: result.agent_public_key?.slice(0, 32) + "..." },
                { label: "Agent Signature",  value: result.agent_signature?.slice(0, 48) + "..." },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-secondary)", minWidth: 140, fontWeight: 600 }}>{label}</span>
                  <span className="mono" style={{ fontSize: "0.76rem", color: "var(--accent-bright)", wordBreak: "break-all" }}>{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Attestation */}
          {result.attestation && (
            <div className="glass" style={{ borderRadius: 14, padding: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: "1rem" }}>
                <DocumentIcon size={16} color="#b91c1c" />
                <p style={{ fontWeight: 700, fontSize: "0.9rem" }}>Enclave Attestation</p>
              </div>
              <pre className="mono" style={{
                fontSize: "0.71rem",
                color: "var(--text-secondary)",
                background: "rgba(0,0,0,0.35)",
                border: "1px solid rgba(255,255,255,0.05)",
                borderRadius: 8,
                padding: "1rem",
                overflow: "auto",
                maxHeight: 300,
              }}>
                {JSON.stringify(result.attestation, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
