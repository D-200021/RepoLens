import { useState } from "react";

const SettingItem = ({ icon, label, desc, color, danger, onClick }) => {
    const [hov, setHov] = useState(false);
    return (
        <div
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 10px", borderRadius: 8, cursor: "pointer",
                background: hov ? (danger ? "rgba(245,86,107,0.1)" : `${color}14`) : "transparent",
                transition: "background 0.15s",
            }}
        >
            <div style={{
                width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                background: hov ? (danger ? "rgba(245,86,107,0.15)" : `${color}22`) : "rgba(255,255,255,0.04)",
                border: `1px solid ${hov ? (danger ? "rgba(245,86,107,0.35)" : `${color}44`) : "rgba(255,255,255,0.06)"}`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 14, transition: "all 0.15s",
            }}>
                {icon}
            </div>
            <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: hov && danger ? "#f5566b" : "var(--text0)", transition: "color 0.15s", fontFamily: "var(--font-ui)" }}>
                    {label}
                </div>
                <div style={{ fontSize: 10, color: "var(--text2)", marginTop: 1, fontFamily: "var(--font-ui)" }}>
                    {desc}
                </div>
            </div>
        </div>
    );
};

export default SettingItem;