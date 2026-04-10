import { PROVIDERS } from "../utilies/Utils";

// ── Inline renderer: **bold**, *italic*, `code` ───────────────────────────
function renderInline(str, keyPrefix = "") {
    if (!str || typeof str !== "string") return null;
    const parts = [];
    const rx = /\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`/g;
    let last = 0, m;
    while ((m = rx.exec(str)) !== null) {
        if (m.index > last)
            parts.push(<span key={`${keyPrefix}t${last}`}>{str.slice(last, m.index)}</span>);
        if (m[1] !== undefined)
            parts.push(<strong key={`${keyPrefix}b${m.index}`} style={{ fontWeight: 700, color: "#e8eaf0" }}>{m[1]}</strong>);
        else if (m[2] !== undefined)
            parts.push(<em key={`${keyPrefix}i${m.index}`} style={{ fontStyle: "italic", color: "#c4c8d8" }}>{m[2]}</em>);
        else if (m[3] !== undefined)
            parts.push(
                <code key={`${keyPrefix}c${m.index}`} style={{
                    fontFamily: "var(--font-mono)", fontSize: "0.85em",
                    padding: "1px 6px", borderRadius: 5,
                    background: "rgba(91,138,245,0.12)",
                    border: "1px solid rgba(91,138,245,0.2)",
                    color: "#7eaaff",
                }}>{m[3]}</code>
            );
        last = m.index + m[0].length;
    }
    if (last < str.length)
        parts.push(<span key={`${keyPrefix}e${last}`}>{str.slice(last)}</span>);
    return parts;
}

// ── Section icon map ──────────────────────────────────────────────────────
const SECTION_ICONS = {
    "what this project does": "◎", "tech stack": "⚙", "dependencies": "⚙",
    "architecture": "⬡", "project structure": "⊞", "key files": "⊞",
    "data flow": "⇄", "entry point": "⬢", "bootstrap": "⬢",
    "how to get started": "▶", "getting started": "▶",
    "notable patterns": "◈", "design decisions": "◈", "patterns": "◈",
};
const getIcon = (title) => {
    const key = (title || "").toLowerCase();
    return Object.entries(SECTION_ICONS).find(([k]) => key.includes(k))?.[1] || "◉";
};

// ── Block parser ──────────────────────────────────────────────────────────
function parseBlocks(text) {
    const lines = text.split("\n");
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
        const line = lines[i];
        if (line.trimStart().startsWith("```")) {
            const lang = line.trim().slice(3).trim();
            const codeLines = [];
            i++;
            while (i < lines.length && !lines[i].trimStart().startsWith("```")) { codeLines.push(lines[i]); i++; }
            blocks.push({ type: "codeblock", lang, code: codeLines.join("\n") });
            i++; continue;
        }
        const h2 = line.match(/^##\s+(.+)$/); if (h2) { blocks.push({ type: "h2", text: h2[1] }); i++; continue; }
        const h3 = line.match(/^###\s+(.+)$/); if (h3) { blocks.push({ type: "h3", text: h3[1] }); i++; continue; }
        const h1 = line.match(/^#\s+(.+)$/); if (h1) { blocks.push({ type: "h1", text: h1[1] }); i++; continue; }
        if (line.match(/^[\-\*•]\s+.+$/)) {
            const items = [];
            while (i < lines.length && lines[i].match(/^[\-\*•]\s+.+$/)) { items.push(lines[i].replace(/^[\-\*•]\s+/, "")); i++; }
            blocks.push({ type: "bullets", items }); continue;
        }
        if (line.match(/^\d+\.\s+.+$/)) {
            const items = [];
            while (i < lines.length && lines[i].match(/^\d+\.\s+.+$/)) { items.push(lines[i].replace(/^\d+\.\s+/, "")); i++; }
            blocks.push({ type: "numbered", items }); continue;
        }
        if (line.trim() === "") { blocks.push({ type: "spacer" }); i++; continue; }
        blocks.push({ type: "p", text: line });
        i++;
    }
    return blocks;
}

// ── OverviewContent renderer ──────────────────────────────────────────────
function OverviewContent({ text }) {
    if (!text || typeof text !== "string") return null;
    const blocks = parseBlocks(text);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 0 }}>
            {blocks.map((block, idx) => {
                switch (block.type) {
                    case "spacer": return <div key={idx} style={{ height: 8 }} />;
                    case "h1": return <div key={idx} style={{ fontSize: 18, fontWeight: 700, color: "#e8eaf0", margin: "24px 0 10px", letterSpacing: "-0.02em" }}>{renderInline(block.text, `h1-${idx}`)}</div>;
                    case "h2": return (
                        <div key={idx} style={{ display: "flex", alignItems: "center", gap: 10, margin: "28px 0 12px", paddingBottom: 10, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                            <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(91,138,245,0.12)", border: "1px solid rgba(91,138,245,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, flexShrink: 0 }}>
                                {getIcon(block.text)}
                            </div>
                            <span style={{ fontSize: 15, fontWeight: 700, color: "#e8eaf0", letterSpacing: "-0.01em" }}>{renderInline(block.text, `h2-${idx}`)}</span>
                        </div>
                    );
                    case "h3": return <div key={idx} style={{ fontSize: 13, fontWeight: 700, color: "#c4c8d8", margin: "14px 0 6px", paddingLeft: 12, borderLeft: "3px solid rgba(91,138,245,0.4)" }}>{renderInline(block.text, `h3-${idx}`)}</div>;
                    case "codeblock": return (
                        <div key={idx} style={{ margin: "10px 0", borderRadius: 8, overflow: "hidden", border: "1px solid rgba(91,138,245,0.2)" }}>
                            {block.lang && <div style={{ padding: "4px 12px", background: "rgba(91,138,245,0.1)", fontSize: 10, fontFamily: "var(--font-mono)", color: "#5b8af5", borderBottom: "1px solid rgba(91,138,245,0.15)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{block.lang}</div>}
                            <pre style={{ margin: 0, padding: "12px 16px", fontSize: 12, lineHeight: 1.65, fontFamily: "var(--font-mono)", color: "#c8d8ff", background: "rgba(13,15,20,0.7)", overflowX: "auto", whiteSpace: "pre" }}>{block.code}</pre>
                        </div>
                    );
                    case "bullets": return (
                        <ul key={idx} style={{ margin: "6px 0", paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 6 }}>
                            {block.items.map((item, j) => (
                                <li key={j} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, lineHeight: 1.75, color: "#9ba3bc" }}>
                                    <span style={{ color: "#5b8af5", fontSize: 16, lineHeight: 1.4, flexShrink: 0 }}>›</span>
                                    <span>{renderInline(item, `bullet-${idx}-${j}`)}</span>
                                </li>
                            ))}
                        </ul>
                    );
                    case "numbered": return (
                        <ol key={idx} style={{ margin: "6px 0", paddingLeft: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 8 }}>
                            {block.items.map((item, j) => (
                                <li key={j} style={{ display: "flex", gap: 10, alignItems: "flex-start", fontSize: 13.5, lineHeight: 1.75, color: "#9ba3bc" }}>
                                    <span style={{ width: 22, height: 22, borderRadius: 6, background: "rgba(91,138,245,0.12)", border: "1px solid rgba(91,138,245,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#5b8af5", flexShrink: 0, fontFamily: "var(--font-mono)" }}>{j + 1}</span>
                                    <span>{renderInline(item, `num-${idx}-${j}`)}</span>
                                </li>
                            ))}
                        </ol>
                    );
                    case "p": default: return (
                        <p key={idx} style={{ fontSize: 13.5, lineHeight: 1.85, color: "#9ba3bc", margin: "3px 0" }}>
                            {renderInline(block.text, `p-${idx}`)}
                        </p>
                    );
                }
            })}
        </div>
    );
}

// ── OverviewTab ───────────────────────────────────────────────────────────
const OverviewTab = ({ repoData }) => (
    <div style={{ padding: 28, width: "98%", animation: "fadeIn 0.3s ease" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
            <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, rgba(91,138,245,0.2), rgba(124,106,245,0.2))", border: "1px solid rgba(91,138,245,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>◎</div>
            <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: "var(--text0)", letterSpacing: "-0.01em" }}>Repository Overview</div>
                <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 3, display: "flex", alignItems: "center", gap: 6 }}>
                    <span>Deep AI analysis</span>
                    <span style={{ color: "var(--border-bright)" }}>·</span>
                    <span style={{ color: PROVIDERS[repoData.usedProvider]?.color, fontWeight: 500 }}>
                        {PROVIDERS[repoData.usedProvider]?.name}
                    </span>
                </div>
            </div>
        </div>
        <div style={{ background: "var(--bg1)", border: "1px solid var(--border)", borderRadius: 14, padding: "24px 28px" }}>
            <OverviewContent text={repoData.explanation} />
        </div>
    </div>
);

export default OverviewTab;