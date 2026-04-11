import { useState } from "react";
import "../resource/AuthPage.css";
import { useNavigate } from "react-router-dom";

// ── AI Providers config ───────────────────────────────────────────────────
const AI_PROVIDERS = [
    {
        id: "gemini",
        name: "Gemini",
        label: "Google Gemini",
        color: "#4285f4",
        badge: "G",
        placeholder: "AIzaSy...",
        hint: "Get key at aistudio.google.com",
        gradient: "linear-gradient(135deg, #4285f4, #34a853)",
    },
    // {
    //     id: "claude",
    //     name: "Claude",
    //     label: "Anthropic Claude",
    //     color: "#D85A30",
    //     badge: "C",
    //     placeholder: "sk-ant-...",
    //     hint: "Get key at console.anthropic.com",
    //     gradient: "linear-gradient(135deg, #D85A30, #f5a623)",
    // },
    // {
    //     id: "openai",
    //     name: "ChatGPT",
    //     label: "OpenAI GPT-4o",
    //     color: "#10a37f",
    //     badge: "O",
    //     placeholder: "sk-proj-...",
    //     hint: "Get key at platform.openai.com",
    //     gradient: "linear-gradient(135deg, #10a37f, #2dd4bf)",
    // },
];

// ── ProviderSelector ──────────────────────────────────────────────────────
const ProviderSelector = ({ value, onChange, error }) => (
    <div className="field-wrapper">
        <label className="field-label" style={{ color: "var(--text2)" }}>AI Provider</label>
        <div className="provider-grid">
            {AI_PROVIDERS.map(p => {
                const active = value === p.id;
                return (
                    <button
                        key={p.id}
                        type="button"
                        onClick={() => onChange(p.id)}
                        className={`provider-card${active ? " active" : ""}`}
                        style={{
                            borderColor: active ? p.color : "rgba(255,255,255,0.09)",
                            background: active ? `${p.color}12` : "rgba(255,255,255,0.03)",
                            boxShadow: active ? `0 0 0 1px ${p.color}44, 0 4px 16px ${p.color}18` : "none",
                        }}
                    >
                        <div className="provider-badge" style={{ background: active ? p.gradient : "rgba(255,255,255,0.08)", color: active ? "#fff" : "var(--text2)" }}>
                            {p.badge}
                        </div>
                        <span className="provider-name" style={{ color: active ? p.color : "var(--text1)" }}>
                            {p.name}
                        </span>
                        {active && (
                            <span className="provider-check" style={{ background: p.color }}>✓</span>
                        )}
                    </button>
                );
            })}
        </div>
        {error && <div className="field-error"><span>⚠</span> {error}</div>}
    </div>
);

// ── ApiKeyInput ───────────────────────────────────────────────────────────
const ApiKeyInput = ({ provider, value, onChange, error }) => {
    const [focused, setFocused] = useState(false);
    const [show, setShow] = useState(false);
    const p = AI_PROVIDERS.find(x => x.id === provider) || AI_PROVIDERS[0];

    return (
        <div className="field-wrapper">
            <label className="field-label" style={{ color: focused ? p.color : "var(--text2)" }}>
                {p.label} API Key
            </label>
            <div
                className="field-input-wrapper"
                style={{
                    border: `1px solid ${error ? "rgba(245,86,107,0.5)" : focused ? `${p.color}88` : "rgba(255,255,255,0.09)"}`,
                    background: focused ? `${p.color}08` : "rgba(255,255,255,0.03)",
                    boxShadow: focused ? `0 0 0 3px ${p.color}15` : "none",
                    transition: "all 0.2s",
                }}
            >
                {/* Provider badge as icon */}
                <div className="field-icon apikey-badge" style={{ background: p.gradient }}>
                    {p.badge}
                </div>
                <input
                    type={show ? "text" : "password"}
                    value={value}
                    onChange={onChange}
                    placeholder={p.placeholder}
                    autoComplete="off"
                    spellCheck={false}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    className="field-input apikey-input"
                    style={{ paddingRight: 64 }}
                />
                <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShow(s => !s)}
                    className="field-pw-toggle"
                    style={{ color: show ? p.color : "var(--text2)" }}
                >
                    {show ? "HIDE" : "SHOW"}
                </button>
            </div>
            <div className="apikey-hint">
                <span>🔑</span>
                <span>{p.hint}</span>
            </div>
            {error && <div className="field-error"><span>⚠</span> {error}</div>}
        </div>
    );
};

// ── PasswordStrength ──────────────────────────────────────────────────────
const PasswordStrength = ({ password }) => {
    if (!password) return null;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    const levels = [
        { label: "Weak", color: "#f5566b" },
        { label: "Fair", color: "#f5a623" },
        { label: "Good", color: "#2dd4bf" },
        { label: "Strong", color: "#3dd68c" },
    ];
    const level = levels[Math.max(0, score - 1)];
    return (
        <div className="password-strength">
            <div className="password-strength-bar">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="password-strength-segment"
                        style={{ background: i <= score ? level.color : "rgba(255,255,255,0.08)" }} />
                ))}
            </div>
            <span className="password-strength-label" style={{ color: level.color }}>
                {level.label} password
            </span>
        </div>
    );
};

// ── Field ─────────────────────────────────────────────────────────────────
const Field = ({ label, type = "text", value, onChange, placeholder, icon, error, autoComplete, onKeyDown }) => {
    const [focused, setFocused] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const isPw = type === "password";
    return (
        <div className="field-wrapper">
            <label className="field-label" style={{ color: focused ? "var(--accent)" : "var(--text2)" }}>
                {label}
            </label>
            <div className="field-input-wrapper" style={{
                border: `1px solid ${error ? "rgba(245,86,107,0.5)" : focused ? "rgba(91,138,245,0.6)" : "rgba(255,255,255,0.09)"}`,
                background: focused ? "rgba(91,138,245,0.04)" : "rgba(255,255,255,0.03)",
                boxShadow: focused ? "0 0 0 3px rgba(91,138,245,0.1)" : "none",
            }}>
                <span className="field-icon" style={{ color: focused ? "var(--accent)" : "var(--text2)" }}>{icon}</span>
                <input
                    type={isPw && showPw ? "text" : type}
                    value={value} onChange={onChange} placeholder={placeholder}
                    autoComplete={autoComplete}
                    onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                    onKeyDown={onKeyDown}
                    className="field-input"
                    style={{ paddingRight: isPw ? 64 : 14 }}
                />
                {isPw && (
                    <button type="button" tabIndex={-1} onClick={() => setShowPw(s => !s)}
                        className="field-pw-toggle" style={{ color: showPw ? "var(--accent)" : "var(--text2)" }}>
                        {showPw ? "HIDE" : "SHOW"}
                    </button>
                )}
            </div>
            {error && <div className="field-error"><span>⚠</span> {error}</div>}
        </div>
    );
};

// ── SubmitBtn ─────────────────────────────────────────────────────────────
const SubmitBtn = ({ children, loading, onClick }) => (
    <button onClick={onClick} disabled={loading} className={`submit-btn${loading ? " loading" : ""}`}>
        {loading ? <span className="submit-spinner" /> : children}
    </button>
);

// ── AuthPage ──────────────────────────────────────────────────────────────
const AuthPage = ({ onLogin, onRegister }) => {
    const navigate = useNavigate();

    const [mode, setMode] = useState("login");
    const [loading, setLoading] = useState(false);
    const [globalError, setGlobalError] = useState("");
    const [success, setSuccess] = useState("");

    // Login
    const [lEmail, setLEmail] = useState("");
    const [lPass, setLPass] = useState("");
    const [lErr, setLErr] = useState({});

    // Signup
    const [sName, setSName] = useState("");
    const [sEmail, setSEmail] = useState("");
    const [sPass, setSPass] = useState("");
    const [sConfirm, setSConfirm] = useState("");
    const [sProvider, setSProvider] = useState("gemini"); // AI provider
    const [sApiKey, setSApiKey] = useState("");       // API key
    const [sErr, setSErr] = useState({});

    const switchMode = (m) => {
        setMode(m); setGlobalError(""); setSuccess("");
        setLErr({}); setSErr({});
    };

    const handleLogin = async () => {
        const errs = {};
        if (!lEmail.trim()) errs.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(lEmail)) errs.email = "Enter a valid email";
        if (!lPass) errs.pass = "Password is required";
        if (Object.keys(errs).length) { setLErr(errs); return; }
        setLoading(true); setGlobalError("");
        try {
            const res = await onLogin(lEmail, lPass);
            if (res?.success) setTimeout(() => {
                setLEmail("");
                setLPass("");
                navigate("/dashboard");
            }, 800);
            else setGlobalError(res?.message || "Login failed.");
        } catch (e) { setGlobalError(e.message); }
        finally { setLoading(false); }
    };

    const handleRegister = async () => {
        const errs = {};
        if (!sName.trim()) errs.name = "Name is required";
        if (!sEmail.trim()) errs.email = "Email is required";
        else if (!/\S+@\S+\.\S+/.test(sEmail)) errs.email = "Enter a valid email";
        if (!sPass) errs.pass = "Password is required";
        else if (sPass.length < 6) errs.pass = "Minimum 6 characters";
        if (!sConfirm) errs.confirm = "Please confirm your password";
        else if (sConfirm !== sPass) errs.confirm = "Passwords don't match";
        if (!sProvider) errs.provider = "Please select an AI provider";
        if (!sApiKey.trim()) errs.apiKey = "API key is required";
        else if (sApiKey.trim().length < 10) errs.apiKey = "Enter a valid API key";
        if (Object.keys(errs).length) { setSErr(errs); return; }
        setLoading(true); setGlobalError("");
        try {
            // provider + apiKey are passed to the register handler
            const res = await onRegister(sName, sEmail, sPass, sProvider, sApiKey.trim());
            if (res?.success) {
                setSName("");
                setSEmail("");
                setSPass("");
                setSConfirm("");
                setSProvider("");
                setSApiKey("");
                setSuccess(res.message || "Account created! Signing you in…");
                setTimeout(() => {
                    setSuccess(""); switchMode("login");
                }, 2000);
            } else {
                setGlobalError(res?.message || "Registration failed.");
            }
        } catch (e) { setGlobalError(e.message); }
        finally { setLoading(false); }
    };

    const onKey = (e) => {
        if (e.key === "Enter") mode === "login" ? handleLogin() : handleRegister();
    };

    return (
        <div className="auth-page">
            <div className="auth-bg-grid" />
            <div className="auth-bg-orb orb-1" />
            <div className="auth-bg-orb orb-2" />
            <div className="auth-bg-orb orb-3" />

            {/* ── LEFT ── */}
            <div className="auth-left">
                <div className="auth-logo">
                    <div className="auth-logo-row">
                        <div className="auth-logo-icon">R</div>
                        <span className="auth-logo-text">RepoLens</span>
                    </div>
                    <p className="auth-logo-sub">AI-powered GitHub repository analysis</p>
                </div>
                <div className="auth-features">
                    {[
                        { icon: "⬡", color: "#3dd68c", title: "Architecture Diagrams", desc: "Visual flow of your entire codebase" },
                        { icon: "◎", color: "#5b8af5", title: "Deep Code Analysis", desc: "AI explains every file in detail" },
                        { icon: "◉", color: "#7c6af5", title: "Chat with your Repo", desc: "Ask anything, mention @files" },
                        { icon: "⊞", color: "#f5a623", title: "File Explorer", desc: "Browse and read any file instantly" },
                    ].map((f, i) => (
                        <div key={i} className="auth-feature-item" style={{ "--f-color": f.color }}>
                            <div className="auth-feature-icon" style={{ background: `${f.color}18`, border: `1px solid ${f.color}33`, color: f.color }}>
                                {f.icon}
                            </div>
                            <div>
                                <div className="auth-feature-title">{f.title}</div>
                                <div className="auth-feature-desc">{f.desc}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="auth-badge">
                    <div className="auth-badge-dot" />
                    Works with any public GitHub repository
                </div>
            </div>

            {/* ── RIGHT ── */}
            <div className="auth-right">
                <div className={`auth-form-box${globalError ? " shake" : ""}`}>

                    <div className="auth-tabs">
                        {["login", "signup"].map(m => (
                            <button key={m} onClick={() => switchMode(m)} className={`auth-tab${mode === m ? " active" : ""}`}>
                                {m === "login" ? "Sign In" : "Create Account"}
                            </button>
                        ))}
                    </div>

                    <div className="auth-heading">
                        <h2 className="auth-title">{mode === "login" ? "Welcome back" : "Get started free"}</h2>
                        <p className="auth-subtitle">
                            {mode === "login" ? "Sign in to your account to continue" : "Create your account — no credit card required"}
                        </p>
                    </div>

                    {globalError && <div className="auth-alert error"><span>⚠</span> {globalError}</div>}
                    {success && <div className="auth-alert success"><span>✓</span> {success}</div>}

                    {/* ── LOGIN ── */}
                    {mode === "login" && (
                        <>
                            <Field label="Email" type="email" value={lEmail}
                                onChange={e => { setLEmail(e.target.value); setLErr(p => ({ ...p, email: "" })); }}
                                placeholder="you@example.com" icon="✉" error={lErr.email}
                                autoComplete="email" onKeyDown={onKey} />
                            <Field label="Password" type="password" value={lPass}
                                onChange={e => { setLPass(e.target.value); setLErr(p => ({ ...p, pass: "" })); }}
                                placeholder="Your password" icon="🔒" error={lErr.pass}
                                autoComplete="current-password" onKeyDown={onKey} />
                            <div className="auth-forgot">
                                <button className="auth-forgot-btn"
                                    onClick={() => setGlobalError("Password reset is not available in this build.")}>
                                    Forgot password?
                                </button>
                            </div>
                            <SubmitBtn loading={loading} onClick={handleLogin}>Sign In →</SubmitBtn>
                        </>
                    )}

                    {/* ── SIGNUP ── */}
                    {mode === "signup" && (
                        <>
                            <Field label="Full Name" type="text" value={sName}
                                onChange={e => { setSName(e.target.value); setSErr(p => ({ ...p, name: "" })); }}
                                placeholder="Jane Smith" icon="👤" error={sErr.name}
                                autoComplete="name" onKeyDown={onKey} />
                            <Field label="Email" type="email" value={sEmail}
                                onChange={e => { setSEmail(e.target.value); setSErr(p => ({ ...p, email: "" })); }}
                                placeholder="you@example.com" icon="✉" error={sErr.email}
                                autoComplete="email" onKeyDown={onKey} />
                            <Field label="Password" type="password" value={sPass}
                                onChange={e => { setSPass(e.target.value); setSErr(p => ({ ...p, pass: "" })); }}
                                placeholder="Min. 6 characters" icon="🔒" error={sErr.pass}
                                autoComplete="new-password" onKeyDown={onKey} />
                            <PasswordStrength password={sPass} />
                            <Field label="Confirm Password" type="password" value={sConfirm}
                                onChange={e => { setSConfirm(e.target.value); setSErr(p => ({ ...p, confirm: "" })); }}
                                placeholder="Repeat your password" icon="🔒" error={sErr.confirm}
                                autoComplete="new-password" onKeyDown={onKey} />

                            {/* ── AI Provider + API Key ── */}
                            <div className="ai-section">
                                <div className="ai-section-header">
                                    <div className="ai-section-icon">🤖</div>
                                    <div>
                                        <div className="ai-section-title">AI Provider Setup</div>
                                        <div className="ai-section-sub">Choose your model and enter your API key</div>
                                    </div>
                                </div>

                                <ProviderSelector
                                    value={sProvider}
                                    onChange={v => { setSProvider(v); setSApiKey(""); setSErr(p => ({ ...p, provider: "", apiKey: "" })); }}
                                    error={sErr.provider}
                                />

                                <ApiKeyInput
                                    provider={sProvider}
                                    value={sApiKey}
                                    onChange={e => { setSApiKey(e.target.value); setSErr(p => ({ ...p, apiKey: "" })); }}
                                    error={sErr.apiKey}
                                />

                                <div className="apikey-security">
                                    <span>🔐</span>
                                    <span>Your API key is encrypted and stored securely. It's never shared or logged.</span>
                                </div>
                            </div>

                            <p className="auth-terms">
                                By creating an account you agree to our{" "}
                                <span className="auth-terms-link">Terms of Service</span>{" "}and{" "}
                                <span className="auth-terms-link">Privacy Policy</span>
                            </p>
                            <SubmitBtn loading={loading} onClick={handleRegister}>Create Account →</SubmitBtn>
                        </>
                    )}

                    <p className="auth-switch">
                        {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                        <button className="auth-switch-btn"
                            onClick={() => switchMode(mode === "login" ? "signup" : "login")}>
                            {mode === "login" ? "Sign up free →" : "Sign in →"}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;