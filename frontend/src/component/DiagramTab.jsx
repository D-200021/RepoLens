import { NODE_COLORS } from "../utilies/Utils";
import FlowDiagram from "./FlowDiagramFromAI";

const DiagramTab = ({ repoData, chatProvider }) => (
    <div style={{ padding: 24, animation: "fadeIn 0.3s ease" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, rgba(61,214,140,0.15), rgba(45,212,191,0.15))", border: "1px solid rgba(61,214,140,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⬡</div>
                <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: "var(--text0)" }}>Architecture Flow</div>
                    <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 1 }}>Click any node for deep AI explanation</div>
                </div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {Object.entries(NODE_COLORS).filter(([k]) => k !== "default").map(([k, c]) => (
                    <div key={k} className="legend-dot">
                        <div style={{ width: 8, height: 8, borderRadius: 2, background: c + "55", border: `1px solid ${c}` }} />
                        {k}
                    </div>
                ))}
            </div>
        </div>
        <div style={{ background: "var(--bg1)", border: "1px solid var(--border)", borderRadius: 12, padding: 16, overflowX: "auto", position: "relative" }}>
            <FlowDiagram
                diagram={repoData.diagram}
                repoData={repoData}
                provider={chatProvider}
            />
        </div>
    </div>
);

export default DiagramTab;