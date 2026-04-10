import { useState, useEffect, useRef } from "react";
import SettingItem from "./SettingItem";

const UserMenu = ({
    user,
    onLogout,
    onUpdateName,
    onUpdatePassword,
    onDeleteAccount,
}) => {
    const [open, setOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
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
            {/* Avatar button */}
            <button
                onClick={() => {
                    setOpen((o) => !o);
                    setSettingsOpen(false);
                }}
                title={user?.name}
                style={{
                    width: 34,
                    height: 34,
                    borderRadius: "50%",
                    border: "none",
                    background: open
                        ? "linear-gradient(135deg, #6b9af8, #8c7af8)"
                        : "linear-gradient(135deg, #5b8af5, #7c6af5)",
                    color: "#fff",
                    fontSize: 13,
                    fontWeight: 700,
                    cursor: "pointer",
                }}
            >
                {initial}
            </button>

            {/* Dropdown */}
            {open && (
                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 10px)",
                        right: 0,
                        width: 240,
                        background: "var(--bg1)",
                        border: "1px solid rgba(255,255,255,0.1)",
                        borderRadius: 14,
                        overflow: "hidden",
                        boxShadow: "0 16px 48px rgba(0,0,0,0.5)",
                        zIndex: 100,
                    }}
                >
                    {/* User Info */}
                    <div
                        style={{
                            padding: "14px",
                            borderBottom: "1px solid rgba(255,255,255,0.07)",
                        }}
                    >
                        <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {user?.name}
                        </div>
                        <div style={{ fontSize: 11, color: "#aaa" }}>
                            {user?.email}
                        </div>
                    </div>

                    {/* Menu */}
                    <div style={{ padding: 6 }}>
                        {/* Settings */}
                        <div style={{ position: "relative" }}>
                            <div
                                onClick={() => setSettingsOpen((prev) => !prev)}
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    padding: "10px",
                                    borderRadius: 8,
                                    cursor: "pointer",
                                    background: settingsOpen
                                        ? "rgba(91,138,245,0.15)"
                                        : "transparent",
                                }}
                            >
                                <span>⚙ Settings</span>
                                <span>›</span>
                            </div>

                            {/* Submenu */}
                            {settingsOpen && (
                                <div
                                    style={{
                                        position: "absolute",
                                        top: 0,
                                        left: "calc(100% + 8px)", // ✅ fixed direction
                                        width: 220,
                                        background: "var(--bg1)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        borderRadius: 12,
                                        boxShadow: "0 12px 40px rgba(0,0,0,0.5)",
                                        zIndex: 101,
                                    }}
                                >
                                    <div style={{ padding: 6 }}>
                                        <SettingItem
                                            icon="👤"
                                            label="Update Name"
                                            onClick={() => {
                                                setOpen(false);
                                                setSettingsOpen(false);
                                                onUpdateName();
                                            }}
                                        />

                                        <SettingItem
                                            icon="🔒"
                                            label="Update Password"
                                            onClick={() => {
                                                setOpen(false);
                                                setSettingsOpen(false);
                                                onUpdatePassword();
                                            }}
                                        />

                                        <SettingItem
                                            icon="🗑"
                                            label="Delete Account"
                                            danger
                                            onClick={() => {
                                                setOpen(false);
                                                setSettingsOpen(false);
                                                onDeleteAccount();
                                            }}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Divider */}
                        <div
                            style={{
                                height: 1,
                                background: "rgba(255,255,255,0.1)",
                                margin: "6px 0",
                            }}
                        />

                        {/* Logout */}
                        <div
                            onClick={() => {
                                setOpen(false);
                                onLogout();
                            }}
                            style={{
                                padding: "10px",
                                cursor: "pointer",
                                borderRadius: 8,
                            }}
                        >
                            ⎋ Sign out
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserMenu;