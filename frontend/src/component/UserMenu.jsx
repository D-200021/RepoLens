import { useState, useEffect, useRef } from "react";
import "../resource/UserMenu.css";
import SettingItem from "./SettingItem";

const UserMenu = ({ user, onLogout, onUpdateName, onUpdatePassword, onDeleteAccount }) => {
    const [open, setOpen] = useState(false);
    const [settingsOpen, setSettingsOpen] = useState(false);
    const ref = useRef(null);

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
        <div ref={ref} className="user-menu">

            <button
                className={`user-menu-btn ${open ? "open" : ""}`}
                onClick={() => { setOpen(o => !o); setSettingsOpen(false); }}
                title={user?.name}
            >
                {initial}
            </button>

            {open && (
                <div className="user-menu-dropdown">

                    <div className="user-menu-header">
                        <div className="user-menu-user">
                            <div className="user-menu-avatar">{initial}</div>
                            <div>
                                <div className="user-menu-name">{user?.name}</div>
                                <div className="user-menu-email">{user?.email}</div>
                            </div>
                        </div>
                    </div>

                    <div className="user-menu-body">

                        <div
                            className={`settings-toggle ${settingsOpen ? "open" : ""}`}
                            onClick={() => setSettingsOpen(s => !s)}
                        >
                            <div className="settings-left">
                                <div className="settings-icon">⚙</div>
                                <span className="settings-text">Settings</span>
                            </div>
                            <span style={{
                                transform: settingsOpen ? "rotate(90deg)" : "rotate(0deg)",
                                transition: "0.2s"
                            }}>›</span>
                        </div>

                        {settingsOpen && (
                            <div className="settings-panel">
                                <SettingItem
                                    icon="🗑"
                                    label="Delete Account"
                                    desc="Permanently remove account"
                                    color="#f5566b"
                                    danger
                                    onClick={() => {
                                        setOpen(false);
                                        setSettingsOpen(false);
                                        onDeleteAccount();
                                    }}
                                />
                            </div>
                        )}

                        <div className="divider" />

                        <div
                            className="logout"
                            onClick={() => { setOpen(false); onLogout(); }}
                        >
                            <div className="logout-icon">⎋</div>
                            <span className="logout-text">Sign out</span>
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
};

export default UserMenu;