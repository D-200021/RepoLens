import { PROVIDERS } from "../utilies/Utils";

export default function ProviderSwitcher({ value, onChange }) {
    return (
        <div style={{
            display: "flex",
            gap: 3,
            background: "var(--bg2)",
            borderRadius: 8,
            padding: 3,
            border: "1px solid var(--border)",
        }}>
            {Object.entries(PROVIDERS).map(([key, p]) => {
                const active = value === key;
                return (
                    <button
                        key={key}
                        onClick={() => onChange(key)}
                        title={p.name}
                        style={{
                            display: "flex", alignItems: "center", gap: 6,
                            padding: "5px 12px",
                            borderRadius: 6,
                            border: active ? `1px solid ${p.color}44` : "1px solid transparent",
                            cursor: "pointer",
                            fontSize: 12,
                            fontWeight: 500,
                            fontFamily: "var(--font-ui)",
                            background: active ? p.color + "22" : "transparent",
                            color: active ? p.color : "var(--text2)",
                            transition: "all 0.15s",
                        }}
                    >
                        <span style={{
                            width: 16, height: 16, borderRadius: "50%",
                            background: active ? p.color : "var(--bg3)",
                            border: active ? "none" : "1px solid var(--border-bright)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 8, color: active ? "#fff" : "var(--text2)",
                            fontWeight: 700, flexShrink: 0,
                            transition: "all 0.15s",
                        }}>
                            {p.badge}
                        </span>
                        {p.name}
                    </button>
                );
            })}
        </div>
    );
}