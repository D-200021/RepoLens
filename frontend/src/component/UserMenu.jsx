import { useState, useEffect, useRef } from "react";

// ── Single settings row ───────────────────────────────────────────────────
const SettingItem = ({ icon, label, desc, color = "#5b8af5", danger, onClick }) => {
    const [hov, setHov] = useState(false);
    const bg = danger ? "rgba(245,86,107,0.1)" : `${color}14`;
    const border = danger ? "rgba(245,86,107,0.25)" : `${color}33`;
    const txt = danger ? "#f5566b" : color;

    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                display: "flex", alignItems: "center", gap: 11,
                padding: "9px 12px", borderRadius: 9, cursor: "pointer",
                background: hov ? bg : "transparent",
                transition: "background 0.15s",
            }}
        >
            <div style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: hov ? (danger ? "rgba(245,86,107,0.15)" : `${color}22`) : "rgba(255,255,255,0.04)",
                border: `1px solid ${hov ? border : "rgba(255,255,255,0.07)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 15, transition: "all 0.15s",
            }}>
                {icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: hov && danger ? "#f5566b" : "var(--text0)", transition: "color 0.15s", fontFamily: "var(--font-ui)" }}>
                    {label}
                </div>
                {desc && (
                    <div style={{ fontSize: 10.5, color: "var(--text2)", marginTop: 1, fontFamily: "var(--font-ui)" }}>
                        {desc}
                    </div>
                )}
            </div>
            <span style={{ fontSize: 10, color: "var(--text2)", opacity: 0.5 }}>›</span>
        </div>
    );
};

// ── UserMenu ──────────────────────────────────────────────────────────────
const UserMenu = ({ user, onLogout, onUpdateName, onUpdatePassword, onDeleteAccount }) => {
    const [open, setOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [logoutHov, setLogoutHov] = useState(false);
    const ref = useRef(null);

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) {
                setOpen(false);
                setSettingsOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const initial = user?.name?.[0]?.toUpperCase() || "U";

    return (
        <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
            <style>{`
                @keyframes menuFadeIn {
                    from { opacity: 0; transform: translateY(-8px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0)     scale(1);    }
                }
                @keyframes settingsSlide {
                    from { opacity: 0; max-height: 0;   }
                    to   { opacity: 1; max-height: 200px; }
                }
            `}</style>

            {/* ── Avatar button ── */}
            <button
                onClick={() => { setOpen(o => !o); setSettingsOpen(false); }}
                title={user?.name}
                style={{
                    width: 34, height: 34, borderRadius: "50%",
                    border: open ? "2px solid rgba(91,138,245,0.6)" : "2px solid transparent",
                    background: "linear-gradient(135deg, #5b8af5, #7c6af5)",
                    color: "#fff", fontSize: 13, fontWeight: 700,
                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    boxShadow: open ? "0 0 0 3px rgba(91,138,245,0.2)" : "0 2px 8px rgba(91,138,245,0.3)",
                    transition: "all 0.2s", fontFamily: "var(--font-ui)",
                }}
                onMouseEnter={e => { if (!open) e.currentTarget.style.boxShadow = "0 0 0 3px rgba(91,138,245,0.25), 0 2px 12px rgba(91,138,245,0.35)"; }}
                onMouseLeave={e => { if (!open) e.currentTarget.style.boxShadow = "0 2px 8px rgba(91,138,245,0.3)"; }}
            >
                {initial}
            </button>

            {/* ── Dropdown ── */}
            {open && (
                <div style={{
                    position: "absolute", top: "calc(100% + 10px)", right: 0,
                    width: 252,
                    background: "var(--bg1)",
                    border: "1px solid rgba(255,255,255,0.09)",
                    borderRadius: 14,
                    boxShadow: "0 20px 60px rgba(0,0,0,0.55), 0 0 0 1px rgba(91,138,245,0.08)",
                    zIndex: 200,
                    overflow: "hidden",
                    animation: "menuFadeIn 0.18s ease",
                }}>

                    {/* ── User info header ── */}
                    <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                            {/* Avatar in dropdown */}
                            <div style={{
                                width: 40, height: 40, borderRadius: "50%", flexShrink: 0,
                                background: "linear-gradient(135deg, #5b8af5, #7c6af5)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 16, color: "#fff", fontWeight: 700,
                                boxShadow: "0 2px 10px rgba(91,138,245,0.35)",
                            }}>
                                {initial}
                            </div>
                            <div style={{ minWidth: 0, flex: 1 }}>
                                <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text0)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontFamily: "var(--font-ui)" }}>
                                    {user?.name}
                                </div>
                                <div style={{ fontSize: 11, color: "var(--text2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2, fontFamily: "var(--font-mono)" }}>
                                    {user?.email}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ── Menu body ── */}
                    <div style={{ padding: "8px 8px 6px" }}>

                        {/* Settings toggle row */}
                        <div
                            onClick={() => setSettingsOpen(s => !s)}
                            style={{
                                display: "flex", alignItems: "center", justifyContent: "space-between",
                                padding: "9px 12px", borderRadius: 9, cursor: "pointer",
                                background: settingsOpen ? "rgba(91,138,245,0.1)" : "transparent",
                                border: settingsOpen ? "1px solid rgba(91,138,245,0.2)" : "1px solid transparent",
                                transition: "all 0.15s", marginBottom: settingsOpen ? 2 : 0,
                            }}
                            onMouseEnter={e => { if (!settingsOpen) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                            onMouseLeave={e => { if (!settingsOpen) e.currentTarget.style.background = "transparent"; }}
                        >
                            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{
                                    width: 28, height: 28, borderRadius: 7,
                                    background: settingsOpen ? "rgba(91,138,245,0.15)" : "rgba(255,255,255,0.05)",
                                    border: `1px solid ${settingsOpen ? "rgba(91,138,245,0.3)" : "rgba(255,255,255,0.07)"}`,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 14, transition: "all 0.15s",
                                }}>⚙</div>
                                <span style={{ fontSize: 13, fontWeight: 500, color: settingsOpen ? "var(--accent)" : "var(--text0)", transition: "color 0.15s", fontFamily: "var(--font-ui)" }}>
                                    Settings
                                </span>
                            </div>
                            {/* Chevron rotates when open */}
                            <span style={{
                                fontSize: 11, color: settingsOpen ? "var(--accent)" : "var(--text2)",
                                display: "inline-block",
                                transform: settingsOpen ? "rotate(90deg)" : "rotate(0deg)",
                                transition: "transform 0.2s, color 0.15s",
                            }}>›</span>
                        </div>

                        {/* ── Inline settings panel (expands downward) ── */}
                        {settingsOpen && (
                            <div style={{
                                borderRadius: 10, overflow: "hidden",
                                background: "rgba(255,255,255,0.025)",
                                border: "1px solid rgba(255,255,255,0.07)",
                                marginBottom: 6,
                                animation: "settingsSlide 0.2s ease",
                            }}>
                                {/* <SettingItem
                                    icon="👤"
                                    label="Update Name"
                                    desc="Change your display name"
                                    color="#5b8af5"
                                    onClick={() => { setOpen(false); setSettingsOpen(false); onUpdateName(); }}
                                />
                                <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 12px" }} />
                                <SettingItem
                                    icon="🔒"
                                    label="Update Password"
                                    desc="Change your password"
                                    color="#7c6af5"
                                    onClick={() => { setOpen(false); setSettingsOpen(false); onUpdatePassword(); }}
                                /> */}
                                <div style={{ height: 1, background: "rgba(255,255,255,0.05)", margin: "0 12px" }} />
                                <SettingItem
                                    icon="🗑"
                                    label="Delete Account"
                                    desc="Permanently remove account"
                                    color="#f5566b"
                                    danger
                                    onClick={() => { setOpen(false); setSettingsOpen(false); onDeleteAccount(); }}
                                />
                            </div>
                        )}

                        {/* Divider */}
                        <div style={{ height: 1, background: "rgba(255,255,255,0.06)", margin: "4px 4px 6px" }} />

                        {/* Sign out */}
                        <div
                            onClick={() => { setOpen(false); onLogout(); }}
                            onMouseEnter={() => setLogoutHov(true)}
                            onMouseLeave={() => setLogoutHov(false)}
                            style={{
                                display: "flex", alignItems: "center", gap: 10,
                                padding: "9px 12px", borderRadius: 9, cursor: "pointer",
                                background: logoutHov ? "rgba(245,86,107,0.08)" : "transparent",
                                border: logoutHov ? "1px solid rgba(245,86,107,0.2)" : "1px solid transparent",
                                transition: "all 0.15s",
                            }}
                        >
                            <div style={{
                                width: 28, height: 28, borderRadius: 7,
                                background: logoutHov ? "rgba(245,86,107,0.12)" : "rgba(255,255,255,0.05)",
                                border: `1px solid ${logoutHov ? "rgba(245,86,107,0.25)" : "rgba(255,255,255,0.07)"}`,
                                display: "flex", alignItems: "center", justifyContent: "center",
                                fontSize: 14, transition: "all 0.15s",
                            }}>⎋</div>
                            <span style={{
                                fontSize: 13, fontWeight: 500,
                                color: logoutHov ? "#f5566b" : "var(--text1)",
                                transition: "color 0.15s", fontFamily: "var(--font-ui)",
                            }}>
                                Sign out
                            </span>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default UserMenu;