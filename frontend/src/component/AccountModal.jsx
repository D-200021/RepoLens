import { useState } from "react";

import "../resource/Modal.css";

const Modal = ({ title, icon, iconColor, onClose, children }) => (
    <div className="modal-overlay">
        <div className="modal-box">
            <div className="modal-header">
                <div className="modal-header-left">
                    <div
                        className="modal-icon"
                        style={{
                            background: `${iconColor}18`,
                            border: `1px solid ${iconColor}33`,
                        }}
                    >
                        {icon}
                    </div>
                    <span className="modal-title">{title}</span>
                </div>

                <button className="modal-close" onClick={onClose}>✕</button>
            </div>

            <div className="modal-body">{children}</div>
        </div>
    </div>
);

const ModalInput = ({ label, type = "text", value, onChange, placeholder, error }) => {
    const [focused, setFocused] = useState(false);

    return (
        <div className="modal-input-wrap">
            <label className={`modal-label ${focused ? "focused" : ""}`}>
                {label}
            </label>

            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className={`modal-input ${focused ? "focused" : ""} ${error ? "error" : ""}`}
            />

            {error && (
                <div className="modal-error">
                    <span>⚠</span>{error}
                </div>
            )}
        </div>
    );
};

const ModalBtn = ({ children, onClick, danger, loading, disabled }) => {
    const cls = `
    modal-btn 
    ${danger ? "danger" : "primary"} 
    ${(loading || disabled) ? "disabled" : ""}
  `;

    return (
        <button onClick={onClick} disabled={loading || disabled} className={cls}>
            {loading ? <span className="spinner" /> : children}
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