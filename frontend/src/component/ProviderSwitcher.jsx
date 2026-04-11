import { PROVIDERS } from "../utilies/Utils";
import "../resource/ProviderSwitcher.css";

export default function ProviderSwitcher({ value, onChange }) {
    return (
        <div className="ps-root">
            {Object.entries(PROVIDERS).map(([key, p]) => {
                const active = value === key;
                return (
                    <button
                        key={key}
                        onClick={() => onChange(key)}
                        title={p.name}
                        className={`ps-btn ${active ? "active" : ""}`}
                        style={{
                            "--ps-color": p.color,
                        }}
                    >
                        <span className={`ps-badge ${active ? "active" : ""}`}>
                            {p.badge}
                        </span>
                        {p.name}
                    </button>
                );
            })}
        </div>
    );
}