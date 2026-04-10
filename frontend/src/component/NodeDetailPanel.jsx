import { useState, useEffect } from "react";
import { NODE_COLORS } from "../utilies/Utils";

const NodeDetailPanel = ({ node, repoData, provider, onClose }) => {
    const [explanation, setExplanation] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("overview");
    const color = NODE_COLORS[node.kind] || NODE_COLORS.default;

    // Fetch on mount via useEffect equivalent — run once
    const [fetched, setFetched] = useState(false);
    if (!fetched) {
        setFetched(true);
        (async () => {
            try {
                const filePaths = repoData.flatTree?.map(f => f.path).join("\n") || "";
                let fileContent = "";
                const match = repoData.flatTree?.find(f =>
                    f.path.toLowerCase().includes(node.label.toLowerCase().replace(/\.[^.]+$/, "")) ||
                    node.label.toLowerCase().includes(f.path.split("/").pop().toLowerCase())
                );
                if (match) {
                    try {
                        const res = await fetch(`https://raw.githubusercontent.com/${repoData.owner}/${repoData.repo}/HEAD/${match.path}`);
                        if (res.ok) fileContent = (await res.text()).slice(0, 3000);
                    } catch (_) { }
                }

                const prompt = `You are analyzing the "${node.label}" component (kind: ${node.kind}) in the GitHub repository "${repoData.owner}/${repoData.repo}".

${fileContent ? `File content:\n\`\`\`\n${fileContent}\n\`\`\`` : `Repository files:\n${filePaths.slice(0, 2000)}`}

Return ONLY this raw JSON (no markdown, no backticks):
{
  "summary": "2-3 sentence overview of what this component does",
  "role": "Its specific architectural role in this system",
  "responsibilities": ["responsibility 1", "responsibility 2", "responsibility 3", "responsibility 4"],
  "dependencies": ["dependency or import 1", "dependency 2"],
  "exposes": ["what it exports or provides to other modules"],
  "patterns": ["design pattern 1", "pattern 2"],
  "dataFlow": "How data flows through this component — inputs and outputs explained",
  "codeInsights": ["specific insight about the code", "another insight", "third insight"],
  "whyItMatters": "Why this component is critical to the overall architecture"
}`;

                const raw = await callAI(provider, [{ role: "user", content: prompt }],
                    "You are a senior software architect. Return only valid raw JSON with no markdown.");

                let parsed = null;
                for (const attempt of [
                    () => JSON.parse(raw.trim()),
                    () => JSON.parse(raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim()),
                    () => { const m = raw.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error(); },
                ]) {
                    try { parsed = attempt(); break; } catch (_) { }
                }
                setExplanation(parsed || { summary: raw, responsibilities: [], dependencies: [], exposes: [], patterns: [], codeInsights: [] });
            } catch (e) {
                setExplanation({ summary: `Error loading explanation: ${e.message}`, responsibilities: [], dependencies: [], exposes: [], patterns: [], codeInsights: [] });
            } finally {
                setLoading(false);
            }
        })();
    }

    const kindIcon = { entry: "⬢", service: "⚙", data: "◈", util: "⬡", config: "◎" }[node.kind] || "◉";
    const sections = [
        { id: "overview", label: "Overview" },
        { id: "flow", label: "Data Flow" },
        { id: "code", label: "Code Insights" },
        { id: "deps", label: "Dependencies" },
    ];

    return (
        <div style={{
            position: "absolute", top: 0, right: 0, bottom: 0, width: 390,
            background: "#0a0c11", borderLeft: `1px solid ${color}33`,
            display: "flex", flexDirection: "column", zIndex: 10,
            boxShadow: `-24px 0 60px rgba(0,0,0,0.6)`,
            animation: "slideInPanel 0.22s ease",
        }}>
            <style>{`
                @keyframes slideInPanel { from { transform: translateX(30px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
                @keyframes spinNode { to { transform: rotate(360deg); } }
                @keyframes fadeUpNode { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
                .dtab { padding: 6px 11px; font-size: 11px; font-weight: 500; cursor: pointer; border: none; background: transparent; border-radius: 6px; transition: all 0.15s; font-family: 'Sora', sans-serif; letter-spacing: 0.02em; color: #5d6480; }
                .dtab:hover { background: rgba(255,255,255,0.05); color: #9ba3bc; }
                .dtab.on { background: ${color}22; color: ${color}; }
                .irow { padding: 9px 0; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; align-items: flex-start; gap: 10px; }
                .irow:last-child { border-bottom: none; }
                .panel-scroll::-webkit-scrollbar { width: 3px; }
                .panel-scroll::-webkit-scrollbar-thumb { background: ${color}33; border-radius: 3px; }
            `}</style>

            {/* Header */}
            <div style={{ padding: "16px 18px 0", borderBottom: `1px solid ${color}22`, flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: color + "1a", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                            {kindIcon}
                        </div>
                        <div>
                            <div style={{ fontSize: 14, fontWeight: 600, color: "#e8eaf0", fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>{node.label}</div>
                            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 10, background: color + "22", color, border: `1px solid ${color}44`, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "0.06em" }}>
                                    {node.kind?.toUpperCase()}
                                </span>
                                <span style={{ fontSize: 11, color: "#5d6480" }}>{node.desc}</span>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose}
                        style={{ width: 28, height: 28, borderRadius: 7, border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)", cursor: "pointer", color: "#5d6480", fontSize: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.15s" }}
                        onMouseEnter={e => { e.currentTarget.style.color = "#e8eaf0"; e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
                        onMouseLeave={e => { e.currentTarget.style.color = "#5d6480"; e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}>
                        ✕
                    </button>
                </div>
                <div style={{ display: "flex", gap: 2, paddingBottom: 0 }}>
                    {sections.map(s => (
                        <button key={s.id} className={`dtab${activeSection === s.id ? " on" : ""}`} onClick={() => setActiveSection(s.id)}>{s.label}</button>
                    ))}
                </div>
            </div>

            {/* Body */}
            <div className="panel-scroll" style={{ flex: 1, overflow: "auto", padding: "18px 18px" }}>
                {loading && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: 220, gap: 14 }}>
                        <div style={{ width: 30, height: 30, border: `2px solid ${color}33`, borderTopColor: color, borderRadius: "50%", animation: "spinNode 0.8s linear infinite" }} />
                        <div style={{ fontSize: 12, color: "#5d6480", fontFamily: "'JetBrains Mono', monospace" }}>Analyzing {node.label}…</div>
                        <div style={{ fontSize: 11, color: "#3a3f52" }}>Fetching deep insights</div>
                    </div>
                )}

                {!loading && explanation && (
                    <div style={{ animation: "fadeUpNode 0.3s ease" }}>

                        {/* ── OVERVIEW ── */}
                        {activeSection === "overview" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                                {/* Summary card */}
                                <div style={{ background: color + "0e", border: `1px solid ${color}22`, borderRadius: 10, padding: "14px 16px" }}>
                                    <div style={{ fontSize: 9, fontWeight: 700, color, letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>Summary</div>
                                    <div style={{ fontSize: 13, lineHeight: 1.8, color: "#9ba3bc" }}>{explanation.summary}</div>
                                </div>

                                {/* Role */}
                                {explanation.role && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>Architectural Role</div>
                                        <div style={{ fontSize: 13, lineHeight: 1.75, color: "#9ba3bc", borderLeft: `3px solid ${color}`, paddingLeft: 12 }}>
                                            {explanation.role}
                                        </div>
                                    </div>
                                )}

                                {/* Why it matters */}
                                {explanation.whyItMatters && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>Why It Matters</div>
                                        <div style={{ fontSize: 13, lineHeight: 1.75, color: "#9ba3bc" }}>{explanation.whyItMatters}</div>
                                    </div>
                                )}

                                {/* Responsibilities */}
                                {explanation.responsibilities?.length > 0 && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>Responsibilities</div>
                                        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                                            {explanation.responsibilities.map((r, i) => (
                                                <div key={i} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                                    <div style={{ width: 20, height: 20, borderRadius: 6, background: color + "1a", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                                                        <span style={{ fontSize: 9, fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{i + 1}</span>
                                                    </div>
                                                    <div style={{ fontSize: 13, lineHeight: 1.65, color: "#9ba3bc" }}>{r}</div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Patterns */}
                                {explanation.patterns?.length > 0 && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 8 }}>Design Patterns</div>
                                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                            {explanation.patterns.map((p, i) => (
                                                <span key={i} style={{ padding: "4px 10px", borderRadius: 20, fontSize: 11, fontFamily: "'JetBrains Mono', monospace", background: color + "15", color, border: `1px solid ${color}33` }}>{p}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* ── DATA FLOW ── */}
                        {activeSection === "flow" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                                {explanation.dataFlow && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>Data Flow</div>
                                        <div style={{ fontSize: 13, lineHeight: 1.8, color: "#9ba3bc", background: color + "0a", border: `1px solid ${color}22`, borderRadius: 10, padding: "14px 16px" }}>
                                            {explanation.dataFlow}
                                        </div>
                                    </div>
                                )}

                                {/* Visual flow */}
                                <div>
                                    <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 12 }}>Visual Flow</div>
                                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                                        {explanation.dependencies?.length > 0 && (
                                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                                <div style={{ fontSize: 10, color: "#5d6480", fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>Inputs ↓</div>
                                                {explanation.dependencies.slice(0, 4).map((d, i) => (
                                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                        <div style={{ padding: "4px 10px", borderRadius: 6, background: "rgba(255,165,50,0.1)", border: "1px solid rgba(255,165,50,0.2)", fontSize: 11, color: "#f5a623", fontFamily: "'JetBrains Mono', monospace", flex: 1 }}>{d}</div>
                                                        <span style={{ color: "#5d6480", fontSize: 12 }}>→</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                        {/* This node */}
                                        <div style={{ padding: "10px 16px", borderRadius: 10, background: color + "1a", border: `1.5px solid ${color}55`, fontSize: 13, fontWeight: 600, color, fontFamily: "'JetBrains Mono', monospace", textAlign: "center", margin: "6px 0" }}>
                                            {node.label}
                                        </div>
                                        {explanation.exposes?.length > 0 && (
                                            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                                                <div style={{ fontSize: 10, color: "#5d6480", fontFamily: "'JetBrains Mono', monospace", marginBottom: 4 }}>Outputs ↑</div>
                                                {explanation.exposes.slice(0, 4).map((e, i) => (
                                                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                                        <span style={{ color: "#5d6480", fontSize: 12 }}>→</span>
                                                        <div style={{ padding: "4px 10px", borderRadius: 6, background: "rgba(61,214,140,0.1)", border: "1px solid rgba(61,214,140,0.2)", fontSize: 11, color: "#3dd68c", fontFamily: "'JetBrains Mono', monospace", flex: 1 }}>{e}</div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* ── CODE INSIGHTS ── */}
                        {activeSection === "code" && (
                            <div>
                                <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 14 }}>Code Insights</div>
                                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                                    {(explanation.codeInsights || []).map((insight, i) => (
                                        <div key={i} style={{ padding: "12px 14px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 10, borderLeft: `3px solid ${color}` }}>
                                            <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                                                <span style={{ fontSize: 16, flexShrink: 0 }}>
                                                    {["💡", "🔍", "⚡", "🏗", "🔗", "📦"][i % 6]}
                                                </span>
                                                <div style={{ fontSize: 13, lineHeight: 1.7, color: "#9ba3bc" }}>{insight}</div>
                                            </div>
                                        </div>
                                    ))}
                                    {!explanation.codeInsights?.length && (
                                        <div style={{ color: "#5d6480", fontSize: 13 }}>No code insights available.</div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* ── DEPENDENCIES ── */}
                        {activeSection === "deps" && (
                            <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                                {explanation.dependencies?.length > 0 && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>
                                            Depends On
                                            <span style={{ color, marginLeft: 6, fontSize: 12 }}>{explanation.dependencies.length}</span>
                                        </div>
                                        <div style={{ background: "rgba(255,165,50,0.05)", border: "1px solid rgba(255,165,50,0.1)", borderRadius: 10, overflow: "hidden" }}>
                                            {explanation.dependencies.map((d, i) => (
                                                <div key={i} className="irow" style={{ padding: "9px 14px", borderBottom: i < explanation.dependencies.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                                                    <span style={{ fontSize: 11, color: "#f5a623", fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>↓</span>
                                                    <span style={{ fontSize: 12, color: "#9ba3bc", fontFamily: "'JetBrains Mono', monospace" }}>{d}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {explanation.exposes?.length > 0 && (
                                    <div>
                                        <div style={{ fontSize: 9, fontWeight: 700, color: "#5d6480", letterSpacing: "0.1em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", marginBottom: 10 }}>
                                            Exposes / Provides
                                            <span style={{ color, marginLeft: 6, fontSize: 12 }}>{explanation.exposes.length}</span>
                                        </div>
                                        <div style={{ background: "rgba(61,214,140,0.05)", border: "1px solid rgba(61,214,140,0.1)", borderRadius: 10, overflow: "hidden" }}>
                                            {explanation.exposes.map((e, i) => (
                                                <div key={i} className="irow" style={{ padding: "9px 14px", borderBottom: i < explanation.exposes.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                                                    <span style={{ fontSize: 11, color: "#3dd68c", fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>↑</span>
                                                    <span style={{ fontSize: 12, color: "#9ba3bc", fontFamily: "'JetBrains Mono', monospace" }}>{e}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

export default NodeDetailPanel