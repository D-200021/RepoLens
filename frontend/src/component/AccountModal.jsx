import { useState } from "react";

// ── Shared modal shell ────────────────────────────────────────────────────
const Modal = ({ title, icon, iconColor, onClose, children }) => (
    <div style={{
        position: "fixed", inset: 0, zIndex: 200,
        display: "flex", alignItems: "center", justifyContent: "center",
        background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
        animation: "modalBgFade 0.2s ease",
    }}>
        <style>{`
            @keyframes modalBgFade  { from { opacity: 0; } to { opacity: 1; } }
            @keyframes modalSlideUp { from { opacity: 0; transform: translateY(20px) scale(0.97); } to { opacity: 1; transform: translateY(0) scale(1); } }
        `}</style>
        <div style={{
            width: "100%", maxWidth: 420, margin: "0 16px",
            background: "var(--bg1)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 18,
            boxShadow: "0 24px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(91,138,245,0.08)",
            animation: "modalSlideUp 0.22s ease",
            overflow: "hidden",
        }}>
            {/* Modal header */}
            <div style={{ padding: "20px 24px 16px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: `${iconColor}18`, border: `1px solid ${iconColor}33`,
                        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17,
                    }}>{icon}</div>
                    <span style={{ fontSize: 15, fontWeight: 700, color: "var(--text0)", fontFamily: "var(--font-ui)" }}>{title}</span>
                </div>
                <button onClick={onClose} style={{
                    width: 30, height: 30, borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)",
                    background: "rgba(255,255,255,0.04)", color: "var(--text2)", fontSize: 14,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "all 0.15s",
                }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; e.currentTarget.style.color = "var(--text0)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "var(--text2)"; }}
                >✕</button>
            </div>
            <div style={{ padding: "20px 24px 24px" }}>{children}</div>
        </div>
    </div>
);

// ── Shared modal input ────────────────────────────────────────────────────
const ModalInput = ({ label, type = "text", value, onChange, placeholder, error }) => {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ marginBottom: error ? 4 : 16 }}>
            <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: focused ? "var(--accent)" : "var(--text2)", marginBottom: 6, letterSpacing: "0.06em", textTransform: "uppercase", transition: "color 0.2s", fontFamily: "var(--font-ui)" }}>
                {label}
            </label>
            <input
                type={type} value={value} onChange={onChange} placeholder={placeholder}
                onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
                style={{
                    width: "100%", height: 44, padding: "0 14px",
                    borderRadius: 10, outline: "none", fontSize: 13.5,
                    color: "var(--text0)", fontFamily: "var(--font-ui)",
                    background: focused ? "rgba(91,138,245,0.05)" : "rgba(255,255,255,0.03)",
                    border: `1px solid ${error ? "rgba(245,86,107,0.5)" : focused ? "rgba(91,138,245,0.5)" : "rgba(255,255,255,0.09)"}`,
                    boxShadow: focused ? "0 0 0 3px rgba(91,138,245,0.1)" : "none",
                    transition: "all 0.2s",
                }}
            />
            {error && <div style={{ fontSize: 11, color: "#f5566b", marginTop: 5, fontFamily: "var(--font-mono)", display: "flex", alignItems: "center", gap: 4 }}><span>⚠</span>{error}</div>}
        </div>
    );
};

// ── Shared modal action button ────────────────────────────────────────────
const ModalBtn = ({ children, onClick, danger, loading, disabled }) => {
    const [hov, setHov] = useState(false);
    const bg = danger
        ? hov ? "rgba(245,86,107,0.2)" : "rgba(245,86,107,0.1)"
        : hov ? "linear-gradient(135deg,#6b9af8,#8c7af8)" : "linear-gradient(135deg,#5b8af5,#7c6af5)";
    return (
        <button onClick={onClick} disabled={loading || disabled}
            onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
            style={{
                height: 44, padding: "0 20px", borderRadius: 10, border: danger ? "1px solid rgba(245,86,107,0.3)" : "none",
                background: loading || disabled ? "rgba(255,255,255,0.06)" : bg,
                color: loading || disabled ? "var(--text2)" : danger ? "#f5566b" : "#fff",
                fontSize: 13, fontWeight: 700, fontFamily: "var(--font-ui)",
                cursor: loading || disabled ? "not-allowed" : "pointer",
                transition: "all 0.2s", transform: hov && !loading && !disabled ? "translateY(-1px)" : "translateY(0)",
                boxShadow: !danger && !loading && !disabled && hov ? "0 6px 20px rgba(91,138,245,0.35)" : "none",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            }}
        >
            {loading
                ? <span style={{ width: 16, height: 16, border: "2px solid rgba(255,255,255,0.2)", borderTopColor: "rgba(255,255,255,0.7)", borderRadius: "50%", animation: "spin 0.7s linear infinite", display: "inline-block" }} />
                : children
            }
        </button>
    );
};

// ── Update Name Modal ─────────────────────────────────────────────────────
export const UpdateNameModal = ({ user, onSave, onClose }) => {
    const [name, setName] = useState(user?.name || "");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const save = async () => {
        if (!name.trim()) { setError("Name cannot be empty"); return; }
        if (name.trim() === user?.name) { onClose(); return; }
        setLoading(true); setError("");
        try { await onSave(name.trim()); setDone(true); setTimeout(onClose, 1000); }
        catch (e) { setError(e.message); }
        finally { setLoading(false); }
    };

    return (
        <Modal title="Update Name" icon="👤" iconColor="#5b8af5" onClose={onClose}>
            {done
                ? <div style={{ textAlign: "center", padding: "12px 0", color: "#3dd68c", fontSize: 14, fontWeight: 600 }}>✓ Name updated!</div>
                : <>
                    <ModalInput label="New full name" value={name} onChange={e => { setName(e.target.value); setError(""); }} placeholder="Jane Smith" error={error} />
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                        <ModalBtn onClick={onClose} disabled={loading} danger>Cancel</ModalBtn>
                        <ModalBtn onClick={save} loading={loading}>Save Name</ModalBtn>
                    </div>
                </>
            }
        </Modal>
    );
};

// ── Update Password Modal ─────────────────────────────────────────────────
export const UpdatePasswordModal = ({ onSave, onClose }) => {
    const [curr, setCurr] = useState("");
    const [next, setNext] = useState("");
    const [confirm, setConfirm] = useState("");
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [done, setDone] = useState(false);

    const save = async () => {
        const errs = {};
        if (!curr) errs.curr = "Current password required";
        if (!next) errs.next = "New password required";
        else if (next.length < 6) errs.next = "Minimum 6 characters";
        if (!confirm) errs.confirm = "Please confirm new password";
        else if (confirm !== next) errs.confirm = "Passwords don't match";
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setLoading(true);
        try { await onSave(curr, next); setDone(true); setTimeout(onClose, 1100); }
        catch (e) { setErrors({ curr: e.message }); }
        finally { setLoading(false); }
    };

    return (
        <Modal title="Update Password" icon="🔒" iconColor="#7c6af5" onClose={onClose}>
            {done
                ? <div style={{ textAlign: "center", padding: "12px 0", color: "#3dd68c", fontSize: 14, fontWeight: 600 }}>✓ Password updated!</div>
                : <>
                    <ModalInput label="Current password" type="password" value={curr} onChange={e => { setCurr(e.target.value); setErrors(p => ({ ...p, curr: "" })); }} placeholder="Your current password" error={errors.curr} />
                    <ModalInput label="New password" type="password" value={next} onChange={e => { setNext(e.target.value); setErrors(p => ({ ...p, next: "" })); }} placeholder="Min. 6 characters" error={errors.next} />
                    <ModalInput label="Confirm new password" type="password" value={confirm} onChange={e => { setConfirm(e.target.value); setErrors(p => ({ ...p, confirm: "" })); }} placeholder="Repeat new password" error={errors.confirm} />
                    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
                        <ModalBtn onClick={onClose} disabled={loading} danger>Cancel</ModalBtn>
                        <ModalBtn onClick={save} loading={loading}>Update Password</ModalBtn>
                    </div>
                </>
            }
        </Modal>
    );
};

// ── Delete Account Modal ──────────────────────────────────────────────────
export const DeleteAccountModal = ({ user, onDelete, onClose }) => {
    const [confirm, setConfirm] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const expected = user?.email || "my account";
    const match = confirm.trim() === expected;

    const del = async () => {
        if (!match) { setError(`Type exactly: ${expected}`); return; }
        setLoading(true);
        try { await onDelete(); }
        catch (e) { setError(e.message); setLoading(false); }
    };

    return (
        <Modal title="Delete Account" icon="🗑" iconColor="#f5566b" onClose={onClose}>
            <div style={{ padding: "10px 14px", borderRadius: 10, background: "rgba(245,86,107,0.08)", border: "1px solid rgba(245,86,107,0.25)", marginBottom: 18 }}>
                <div style={{ fontSize: 12, color: "#f5566b", lineHeight: 1.65, fontFamily: "var(--font-ui)" }}>
                    ⚠ This action is <strong>permanent</strong>. Your account and all data will be deleted immediately and cannot be recovered.
                </div>
            </div>
            <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 12, color: "var(--text2)", marginBottom: 8, fontFamily: "var(--font-ui)", lineHeight: 1.5 }}>
                    To confirm, type your email address:
                    <span style={{ color: "var(--text0)", fontFamily: "var(--font-mono)", marginLeft: 6, background: "rgba(255,255,255,0.06)", padding: "1px 6px", borderRadius: 5 }}>{expected}</span>
                </div>
                <ModalInput label="Confirm by typing your email" value={confirm} onChange={e => { setConfirm(e.target.value); setError(""); }} placeholder={expected} error={error} />
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <ModalBtn onClick={onClose} disabled={loading}>Cancel</ModalBtn>
                <ModalBtn onClick={del} loading={loading} danger disabled={!match}>
                    Delete My Account
                </ModalBtn>
            </div>
        </Modal>
    );
};