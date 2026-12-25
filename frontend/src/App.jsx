import { useState } from "react";

const DEMO_PRESETS = {
  caregiver: {
    label: "Caregiver Session Note",
    task: "Summarize progress objectively and list 3 clear follow-up steps.",
    customTerms: "Jordan Vance, Elena Vance",
    text: "Client Jordan Vance (DOB 04/12/2016, ID 442-89-1102) completed 45 minutes of communication skill building at 742 Evergreen Terrace. Parent Elena Vance (elena.vance@example.com, 407-555-0194) reported smoother evening routines since Monday.",
  },
  student: {
    label: "Student Advisor Email",
    task: "Draft a calm, supportive reply confirming next steps.",
    customTerms: "Marcus Sterling",
    text: "Hi Advisor, this is Marcus Sterling (ID 883-21-9044). I missed my exam on 11/14/2026 due to a family emergency. Please call me at (321) 555-0148 or email m.sterling@college.edu to schedule a makeup.",
  },
  helpdesk: {
    label: "IT Helpdesk Ticket",
    task: "Extract the technical issue and write a polite troubleshooting checklist.",
    customTerms: "Devon Brooks",
    text: "User Devon Brooks at 1805 Pine Avenue reported VPN login failures on 12/20/2026. Reach him at devon.b@enterprise.org or 407-555-0188 before resetting account token 991-44-2210.",
  },
};

function MaskLogo() {
  return (
    <svg width="42" height="42" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="url(#maskGrad)" />
      <path
        d="M12 24C12 19.5 20.5 16 32 16C43.5 16 52 19.5 52 24V31C52 41.5 42.5 48 32 48C21.5 48 12 41.5 12 31V24Z"
        fill="#090D16"
        fillOpacity="0.9"
      />
      <path
        d="M18.5 29.5C21.5 26.8 26.5 26.8 29.5 29.5C26.5 32.2 21.5 32.2 18.5 29.5Z"
        fill="#38BDF8"
      />
      <path
        d="M34.5 29.5C37.5 26.8 42.5 26.8 45.5 29.5C42.5 32.2 37.5 32.2 34.5 29.5Z"
        fill="#38BDF8"
      />
      <defs>
        <linearGradient id="maskGrad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0EA5E9" />
          <stop offset="1" stopColor="#10B981" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function FormattedOutput({ text }) {
  return text.split("\n").map((line, index) => {
    const cleanLine = line.replace(/\*\*/g, "");
    const isHeader = line.trim().startsWith("**") && line.trim().endsWith("**");
    return (
      <p
        key={index}
        style={{
          margin: index === 0 ? "0 0 8px" : "6px 0",
          fontWeight: isHeader ? 700 : 400,
          color: isHeader ? "#34d399" : "#e2e8f0",
        }}
      >
        {cleanLine}
      </p>
    );
  });
}

export default function App() {
  const [rawText, setRawText] = useState(DEMO_PRESETS.caregiver.text);
  const [taskPrompt, setTaskPrompt] = useState(DEMO_PRESETS.caregiver.task);
  const [customTerms, setCustomTerms] = useState(DEMO_PRESETS.caregiver.customTerms);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const applyPreset = (key) => {
    const preset = DEMO_PRESETS[key];
    setRawText(preset.text);
    setTaskPrompt(preset.task);
    setCustomTerms(preset.customTerms);
    setResult(null);
    setError("");
  };

  const handleMaskAndRun = async () => {
    setLoading(true);
    setError("");
    try {
      const apiBase = "http://127.0.0.1:8000";
      const response = await fetch(`${apiBase}/api/mask`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_text: rawText,
          task_prompt: taskPrompt,
          custom_terms: customTerms
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean),
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error (${response.status})`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      {/* Top Navigation & Brand Header */}
      <header style={headerStyle}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <MaskLogo />
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <h1 style={{ margin: 0, fontSize: "1.85rem", color: "#f8fafc", letterSpacing: "0.04em" }}>
                M.A.S.K.
              </h1>
              <span style={badgeStyle}>ZERO-EXPOSURE RAM VAULT</span>
            </div>
            <p style={{ margin: "3px 0 0", color: "#94a3b8", fontSize: "0.92rem" }}>
              Memory-Only Anonymized Sanitization Kernel — Zero-Exposure PHI/PII Firewall for Cloud AI
            </p>
          </div>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <button onClick={() => applyPreset("caregiver")} style={secondaryBtn}>
            Caregiver Sample
          </button>
          <button onClick={() => applyPreset("student")} style={secondaryBtn}>
            Student Sample
          </button>
          <button onClick={() => applyPreset("helpdesk")} style={secondaryBtn}>
            IT Ticket Sample
          </button>
        </div>
      </header>

      {/* Live Ephemeral RAM Audit Bar */}
      {result && (
        <div style={statusBanner}>
          <div>
            <div style={{ fontWeight: 700, color: "#6ee7b7", fontSize: "0.95rem" }}>
              KERNEL AUDIT: {result.redaction_count} Identifiers Cloaked ({result.redacted_categories.join(", ") || "None"})
            </div>
            <div style={{ fontSize: "0.82rem", marginTop: "4px", color: "#a7f3d0", fontFamily: "monospace" }}>
              Tokens: {result.ephemeral_tokens_used.join("  |  ") || "None"}
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontWeight: 700, color: "#38bdf8", fontSize: "0.95rem" }}>
              VOLATILE RAM: {result.vault_wiped ? `WIPED (${result.ram_bytes_after_wipe} BYTES RETAINED)` : "ACTIVE"}
            </div>
            <div style={{ fontSize: "0.82rem", marginTop: "4px", color: "#94a3b8", fontFamily: "monospace" }}>
              Session: {result.session_id.slice(0, 12)}
            </div>
          </div>
        </div>
      )}

      {/* Three-Stage Pipeline Grid */}
      <div style={gridStyle}>
        {/* Column 1: Local Raw Input */}
        <section style={{ ...cardStyle, borderTop: "3px solid #f59e0b" }}>
          <div style={stepTagAmber}>STAGE 1 • LOCAL DEVICE (PRIVATE)</div>
          <h2 style={colHeading}>Raw Input & Policy</h2>

          <label style={labelStyle}>Sensitive Note or Message (Contains PHI / PII)</label>
          <textarea
            rows={6}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            style={inputStyle}
          />

          <label style={labelStyle}>Custom Names or Terms to Cloak (Comma Separated)</label>
          <input
            value={customTerms}
            onChange={(e) => setCustomTerms(e.target.value)}
            style={inputStyle}
          />

          <label style={labelStyle}>AI Task Instruction</label>
          <input
            value={taskPrompt}
            onChange={(e) => setTaskPrompt(e.target.value)}
            style={inputStyle}
          />

          <button onClick={handleMaskAndRun} disabled={loading} style={primaryBtn}>
            {loading ? "Cloaking & Running AI..." : "Mask Prompt & Run AI"}
          </button>

          {error && <p style={{ color: "#f87171", marginTop: "10px", fontSize: "0.88rem" }}>{error}</p>}
        </section>

        {/* Column 2: Cloud Wire Inspector */}
        <section style={{ ...cardStyle, borderTop: "3px solid #38bdf8" }}>
          <div style={stepTagCyan}>STAGE 2 • CLOUD WIRE INSPECTOR</div>
          <h2 style={colHeading}>What Cloud AI Actually Sees</h2>
          <p style={subText}>
            Exact scrubbed payload transmitted over HTTPS. Real names, IDs, dates, and addresses never leave RAM.
          </p>
          <pre style={wireBoxStyle}>
            {result
              ? result.sanitized_prompt_sent_to_cloud
              : "Click 'Mask Prompt & Run AI' to inspect the anonymized cloud payload..."}
          </pre>
        </section>

        {/* Column 3: Local Re-Hydrated Output */}
        <section style={{ ...cardStyle, borderTop: "3px solid #10b981" }}>
          <div style={stepTagGreen}>STAGE 3 • LOCAL RE-HYDRATION</div>
          <h2 style={colHeading}>Restored Private Output</h2>
          <p style={subText}>
            Tokens are restored locally on your screen after Gemini responds, and the RAM vault is purged.
          </p>
          <div style={outputBoxStyle}>
            {result ? (
              <FormattedOutput text={result.final_rehydrated_response} />
            ) : (
              <span style={{ color: "#64748b" }}>
                Your restored, human-readable AI response will appear here...
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

const pageStyle = {
  fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
  maxWidth: "1280px",
  margin: "0 auto",
  padding: "24px",
  backgroundColor: "#090d16",
  minHeight: "100vh",
  color: "#f8fafc",
  boxSizing: "border-box",
};

const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "16px",
  paddingBottom: "20px",
  marginBottom: "22px",
  borderBottom: "1px solid #1e293b",
};

const badgeStyle = {
  backgroundColor: "rgba(56, 189, 248, 0.12)",
  color: "#38bdf8",
  border: "1px solid rgba(56, 189, 248, 0.3)",
  fontSize: "0.72rem",
  fontWeight: 700,
  padding: "3px 8px",
  borderRadius: "999px",
  letterSpacing: "0.06em",
};

const statusBanner = {
  backgroundColor: "rgba(16, 185, 129, 0.1)",
  border: "1px solid rgba(16, 185, 129, 0.35)",
  borderRadius: "10px",
  padding: "14px 18px",
  marginBottom: "22px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  flexWrap: "wrap",
  gap: "12px",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
  gap: "18px",
};

const cardStyle = {
  backgroundColor: "#111827",
  border: "1px solid #1e293b",
  borderRadius: "12px",
  padding: "20px",
  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.4)",
  display: "flex",
  flexDirection: "column",
};

const stepTagAmber = { fontSize: "0.72rem", fontWeight: 700, color: "#fbbf24", letterSpacing: "0.06em", marginBottom: "4px" };
const stepTagCyan = { fontSize: "0.72rem", fontWeight: 700, color: "#38bdf8", letterSpacing: "0.06em", marginBottom: "4px" };
const stepTagGreen = { fontSize: "0.72rem", fontWeight: 700, color: "#34d399", letterSpacing: "0.06em", marginBottom: "4px" };

const colHeading = { margin: "0 0 10px", fontSize: "1.15rem", color: "#f8fafc", fontWeight: 700 };
const subText = { fontSize: "0.85rem", color: "#94a3b8", marginTop: 0, marginBottom: "12px", lineHeight: 1.45 };
const labelStyle = { fontSize: "0.82rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "5px", marginTop: "10px" };

const inputStyle = {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #334155",
  backgroundColor: "#0f172a",
  color: "#f8fafc",
  fontSize: "0.92rem",
  lineHeight: 1.45,
  boxSizing: "border-box",
};

const primaryBtn = {
  marginTop: "18px",
  padding: "12px 16px",
  background: "linear-gradient(135deg, #0284c7 0%, #10b981 100%)",
  color: "#ffffff",
  border: "none",
  borderRadius: "8px",
  fontWeight: 700,
  fontSize: "0.95rem",
  cursor: "pointer",
  letterSpacing: "0.02em",
};

const secondaryBtn = {
  padding: "8px 13px",
  backgroundColor: "#1e293b",
  color: "#e2e8f0",
  border: "1px solid #334155",
  borderRadius: "8px",
  fontWeight: 600,
  fontSize: "0.85rem",
  cursor: "pointer",
};

const wireBoxStyle = {
  padding: "14px",
  borderRadius: "8px",
  backgroundColor: "#090d16",
  border: "1px solid #1e293b",
  color: "#7dd3fc",
  fontFamily: "'Fira Code', monospace",
  fontSize: "0.88rem",
  lineHeight: 1.55,
  overflowX: "auto",
  flexGrow: 1,
  whiteSpace: "pre-wrap",
  margin: 0,
};

const outputBoxStyle = {
  padding: "14px",
  borderRadius: "8px",
  backgroundColor: "#0f172a",
  border: "1px solid #1e293b",
  fontSize: "0.92rem",
  lineHeight: 1.55,
  flexGrow: 1,
};
