import { useState } from "react";
import "../resource/SettingItem.css";

const SettingItem = ({ icon, label, desc, color = "#5b8af5", danger, onClick }) => {
    const [hov, setHov] = useState(false);

    const bg = danger ? "rgba(245,86,107,0.1)" : `${color}14`;
    const border = danger ? "rgba(245,86,107,0.25)" : `${color}33`;

    return (
        <div
            className="setting-item"
            onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                background: hov ? bg : "transparent",
            }}
        >
            <div
                className="setting-item-icon"
                style={{
                    background: hov
                        ? (danger ? "rgba(245,86,107,0.15)" : `${color}22`)
                        : "rgba(255,255,255,0.04)",
                    border: `1px solid ${hov ? border : "rgba(255,255,255,0.07)"}`,
                }}
            >
                {icon}
            </div>

            <div className="setting-item-content">
                <div
                    className="setting-item-label"
                    style={{
                        color: hov && danger ? "#f5566b" : "var(--text0)",
                    }}
                >
                    {label}
                </div>

                {desc && (
                    <div className="setting-item-desc">
                        {desc}
                    </div>
                )}
            </div>

            <span className="setting-item-arrow">›</span>
        </div>
    );
};

export default SettingItem;