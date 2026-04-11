import { useState } from "react";
import "../resource/AuthPage.css";
import { useNavigate } from "react-router-dom";

// ── PasswordStrength — outside parent so it never re-mounts ──────────────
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
                    <div
                        key={i}
                        className="password-strength-segment"
                        style={{ background: i <= score ? level.color : "rgba(255,255,255,0.08)" }}
                    />
                ))}
            </div>
            <span className="password-strength-label" style={{ color: level.color }}>
                {level.label} password
            </span>
        </div>
    );
};

// ── Field — own focus + showPw state per instance ────────────────────────
const Field = ({ label, type = "text", value, onChange, placeholder, icon, error, autoComplete, onKeyDown }) => {
    const [focused, setFocused] = useState(false);
    const [showPw, setShowPw] = useState(false);
    const isPw = type === "password";

    return (
        <div className="field-wrapper">
            <label
                className="field-label"
                style={{ color: focused ? "var(--accent)" : "var(--text2)" }}
            >
                {label}
            </label>

            <div
                className="field-input-wrapper"
                style={{
                    border: `1px solid ${error ? "rgba(245,86,107,0.5)" :
                        focused ? "rgba(91,138,245,0.6)" :
                            "rgba(255,255,255,0.09)"
                        }`,
                    background: focused ? "rgba(91,138,245,0.04)" : "rgba(255,255,255,0.03)",
                    boxShadow: focused ? "0 0 0 3px rgba(91,138,245,0.1)" : "none",
                }}
            >
                <span
                    className="field-icon"
                    style={{ color: focused ? "var(--accent)" : "var(--text2)" }}
                >
                    {icon}
                </span>

                <input
                    type={isPw && showPw ? "text" : type}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                    onKeyDown={onKeyDown}
                    className="field-input"
                    style={{ paddingRight: isPw ? 64 : 14 }}
                />

                {isPw && (
                    <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setShowPw(s => !s)}
                        className="field-pw-toggle"
                        style={{ color: showPw ? "var(--accent)" : "var(--text2)" }}
                    >
                        {showPw ? "HIDE" : "SHOW"}
                    </button>
                )}
            </div>

            {error && (
                <div className="field-error">
                    <span>⚠</span> {error}
                </div>
            )}
        </div>
    );
};

// ── SubmitBtn ─────────────────────────────────────────────────────────────
const SubmitBtn = ({ children, loading, onClick }) => (
    <button
        onClick={onClick}
        disabled={loading}
        className={`submit-btn${loading ? " loading" : ""}`}
    >
        {loading
            ? <span className="submit-spinner" />
            : children
        }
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
    const [sErr, setSErr] = useState({});

    const switchMode = (m) => {
        setMode(m);
        setGlobalError(""); setSuccess("");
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
            if (res.success) {
                setTimeout(() => {
                    navigate("/dashboard");
                }, 1000);
            } else {
                setGlobalError(res.message);
            }
        }
        catch (e) { setGlobalError(e.message); }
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
        if (Object.keys(errs).length) { setSErr(errs); return; }
        setLoading(true); setGlobalError("");
        try {
            const res = await onRegister(sName, sEmail, sPass);
            if (res.success) {
                setSuccess(res.message);
                setTimeout(() => {
                    setSuccess("");
                    switchMode("login");
                }, 2000);
            } else {
                setSuccess(res.message);
            }

        }
        catch (e) { setGlobalError(e.message); }
        finally { setLoading(false); }
    };

    const onKey = (e) => {
        if (e.key === "Enter") mode === "login" ? handleLogin() : handleRegister();
    };

    return (
        <div className="auth-page">
            {/* Background */}
            <div className="auth-bg-grid" />
            <div className="auth-bg-orb orb-1" />
            <div className="auth-bg-orb orb-2" />
            <div className="auth-bg-orb orb-3" />

            {/* ── LEFT — branding ── */}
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

            {/* ── RIGHT — form ── */}
            <div className="auth-right">
                <div className={`auth-form-box${globalError ? " shake" : ""}`}>

                    {/* Tab switcher */}
                    <div className="auth-tabs">
                        {["login", "signup"].map(m => (
                            <button
                                key={m}
                                onClick={() => switchMode(m)}
                                className={`auth-tab${mode === m ? " active" : ""}`}
                            >
                                {m === "login" ? "Sign In" : "Create Account"}
                            </button>
                        ))}
                    </div>

                    {/* Heading */}
                    <div className="auth-heading">
                        <h2 className="auth-title">
                            {mode === "login" ? "Welcome back" : "Get started free"}
                        </h2>
                        <p className="auth-subtitle">
                            {mode === "login"
                                ? "Sign in to your account to continue"
                                : "Create your account — no credit card required"}
                        </p>
                    </div>

                    {/* Alerts */}
                    {globalError && (
                        <div className="auth-alert error">
                            <span>⚠</span> {globalError}
                        </div>
                    )}
                    {success && (
                        <div className="auth-alert success">
                            <span>✓</span> {success}
                        </div>
                    )}

                    {/* ── Login form ── */}
                    {mode === "login" && (
                        <>
                            <Field label="Email" type="email" value={lEmail}
                                onChange={e => { setLEmail(e.target.value); setLErr(p => ({ ...p, email: "" })); }}
                                placeholder="you@example.com" icon="✉" error={lErr.email}
                                autoComplete="email" onKeyDown={onKey}
                            />
                            <Field label="Password" type="password" value={lPass}
                                onChange={e => { setLPass(e.target.value); setLErr(p => ({ ...p, pass: "" })); }}
                                placeholder="Your password" icon="🔒" error={lErr.pass}
                                autoComplete="current-password" onKeyDown={onKey}
                            />
                            <div className="auth-forgot">
                                <button
                                    className="auth-forgot-btn"
                                    onClick={() => setGlobalError("Password reset is not available in this build.")}
                                >
                                    Forgot password?
                                </button>
                            </div>
                            <SubmitBtn loading={loading} onClick={handleLogin}>Sign In →</SubmitBtn>
                        </>
                    )}

                    {/* ── Signup form ── */}
                    {mode === "signup" && (
                        <>
                            <Field label="Full Name" type="text" value={sName}
                                onChange={e => { setSName(e.target.value); setSErr(p => ({ ...p, name: "" })); }}
                                placeholder="Jane Smith" icon="👤" error={sErr.name}
                                autoComplete="name" onKeyDown={onKey}
                            />
                            <Field label="Email" type="email" value={sEmail}
                                onChange={e => { setSEmail(e.target.value); setSErr(p => ({ ...p, email: "" })); }}
                                placeholder="you@example.com" icon="✉" error={sErr.email}
                                autoComplete="email" onKeyDown={onKey}
                            />
                            <Field label="Password" type="password" value={sPass}
                                onChange={e => { setSPass(e.target.value); setSErr(p => ({ ...p, pass: "" })); }}
                                placeholder="Min. 6 characters" icon="🔒" error={sErr.pass}
                                autoComplete="new-password" onKeyDown={onKey}
                            />
                            <PasswordStrength password={sPass} />
                            <Field label="Confirm Password" type="password" value={sConfirm}
                                onChange={e => { setSConfirm(e.target.value); setSErr(p => ({ ...p, confirm: "" })); }}
                                placeholder="Repeat your password" icon="🔒" error={sErr.confirm}
                                autoComplete="new-password" onKeyDown={onKey}
                            />
                            <p className="auth-terms">
                                By creating an account you agree to our{" "}
                                <span className="auth-terms-link">Terms of Service</span>
                                {" "}and{" "}
                                <span className="auth-terms-link">Privacy Policy</span>
                            </p>
                            <SubmitBtn loading={loading} onClick={handleRegister}>
                                Create Account →
                            </SubmitBtn>
                        </>
                    )}

                    {/* Switch mode */}
                    <p className="auth-switch">
                        {mode === "login" ? "Don't have an account? " : "Already have an account? "}
                        <button
                            className="auth-switch-btn"
                            onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                        >
                            {mode === "login" ? "Sign up free →" : "Sign in →"}
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AuthPage;