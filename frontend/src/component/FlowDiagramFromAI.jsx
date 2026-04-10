import { useState } from "react";
import { NODE_COLORS } from "../utilies/Utils";
import NodeDetailPanel from "./NodeDetailPanel";

// const FlowDiagramFromAI = ({ diagram }) => {
//     if (!diagram) return (
//         <div style={{
//             color: "var(--text2)",
//             fontSize: 13,
//             textAlign: "center",
//             padding: "60px 20px",
//             fontFamily: "var(--font-mono)",
//         }}>
//             <div style={{ fontSize: 28, marginBottom: 10, opacity: 0.3 }}>⬡</div>
//             Flow diagram will appear after analysis.
//         </div>
//     );

//     const { nodes = [], edges = [] } = diagram;
//     if (!nodes.length) return null;

//     const COL_W = 170, ROW_H = 90, PAD_X = 40, PAD_Y = 40;

//     // Group by layer
//     const layers = {};
//     nodes.forEach(n => {
//         if (!layers[n.layer]) layers[n.layer] = [];
//         layers[n.layer].push(n);
//     });

//     // Raw positions (y can go negative with centering)
//     const rawPos = {};
//     Object.entries(layers).forEach(([layer, ns]) => {
//         const l = parseInt(layer, 10);
//         ns.forEach((n, i) => {
//             rawPos[n.id] = {
//                 x: PAD_X + l * (COL_W + 60),
//                 y: i * ROW_H - ((ns.length - 1) * ROW_H) / 2,
//             };
//         });
//     });

//     // Shift up so no node clips the top
//     const allYs = Object.values(rawPos).map(p => p.y);
//     const minY = Math.min(...allYs);
//     const yShift = PAD_Y - minY;

//     const positions = {};
//     Object.keys(rawPos).forEach(id => {
//         positions[id] = { x: rawPos[id].x, y: rawPos[id].y + yShift };
//     });

//     const maxLayer = Math.max(...nodes.map(n => n.layer));
//     const maxY = Math.max(...Object.values(positions).map(p => p.y));
//     const W = PAD_X * 2 + (maxLayer + 1) * (COL_W + 60);
//     const H = Math.max(maxY + 56 + PAD_Y, 260);

//     return (
//         <div style={{ width: "100%", minHeight: 260, overflowX: "auto" }}>
//             <svg width={Math.max(W, 400)} height={H} viewBox={`0 0 ${Math.max(W, 400)} ${H}`}>
//                 <defs>
//                     <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
//                         <path d="M1 1L9 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
//                     </marker>
//                     {/* Glow filter per color */}
//                     {Object.entries(NODE_COLORS).map(([kind, color]) => (
//                         <filter key={kind} id={`glow-${kind}`} x="-20%" y="-20%" width="140%" height="140%">
//                             <feGaussianBlur stdDeviation="3" result="blur" />
//                             <feFlood floodColor={color} floodOpacity="0.3" result="color" />
//                             <feComposite in="color" in2="blur" operator="in" result="glow" />
//                             <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
//                         </filter>
//                     ))}
//                 </defs>

//                 {/* Grid lines (subtle) */}
//                 {Array.from({ length: maxLayer + 2 }).map((_, i) => (
//                     <line
//                         key={i}
//                         x1={PAD_X + i * (COL_W + 60) - 20}
//                         y1={0} x2={PAD_X + i * (COL_W + 60) - 20} y2={H}
//                         stroke="rgba(255,255,255,0.03)" strokeWidth="1"
//                         strokeDasharray="4 6"
//                     />
//                 ))}

//                 {/* Edges */}
//                 {edges.map((e, i) => {
//                     const from = positions[e.from];
//                     const to = positions[e.to];
//                     if (!from || !to) return null;
//                     const x1 = from.x + COL_W, y1 = from.y + 24;
//                     const x2 = to.x, y2 = to.y + 24;
//                     const mx = (x1 + x2) / 2;
//                     const fromColor = NODE_COLORS[nodes.find(n => n.id === e.from)?.kind] || "#5d6480";
//                     return (
//                         <g key={i}>
//                             {/* Glow path */}
//                             <path
//                                 d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
//                                 fill="none" stroke={fromColor} strokeWidth="4" opacity="0.1"
//                             />
//                             {/* Main path */}
//                             <path
//                                 d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
//                                 fill="none" stroke={fromColor} strokeWidth="1.5"
//                                 strokeDasharray="5 3" opacity="0.6"
//                                 markerEnd="url(#flow-arrow)"
//                             />
//                         </g>
//                     );
//                 })}

//                 {/* Nodes */}
//                 {nodes.map(n => {
//                     const pos = positions[n.id];
//                     if (!pos) return null;
//                     const color = NODE_COLORS[n.kind] || NODE_COLORS.default;
//                     const NODE_H = 48;

//                     return (
//                         <g key={n.id}>
//                             {/* Shadow/glow rect */}
//                             <rect
//                                 x={pos.x - 2} y={pos.y - 2}
//                                 width={COL_W + 4} height={NODE_H + 4}
//                                 rx={11} fill={color} opacity="0.08"
//                             />
//                             {/* Main rect */}
//                             <rect
//                                 x={pos.x} y={pos.y}
//                                 width={COL_W} height={NODE_H}
//                                 rx={9}
//                                 fill="rgba(13,15,20,0.9)"
//                                 stroke={color}
//                                 strokeWidth="1"
//                                 opacity="0.95"
//                             />
//                             {/* Left accent bar */}
//                             <rect
//                                 x={pos.x} y={pos.y + 10}
//                                 width={3} height={NODE_H - 20}
//                                 rx={2} fill={color}
//                             />
//                             {/* Label */}
//                             <text
//                                 x={pos.x + 14} y={pos.y + 18}
//                                 dominantBaseline="central"
//                                 fontSize={12} fontWeight={600} fill={color}
//                                 fontFamily="'JetBrains Mono', monospace"
//                             >
//                                 {n.label.length > 16 ? n.label.slice(0, 15) + "…" : n.label}
//                             </text>
//                             {/* Desc */}
//                             <text
//                                 x={pos.x + 14} y={pos.y + 34}
//                                 dominantBaseline="central"
//                                 fontSize={10} fill="rgba(155,163,188,0.8)"
//                                 fontFamily="'Sora', sans-serif"
//                             >
//                                 {n.desc?.length > 22 ? n.desc.slice(0, 21) + "…" : n.desc}
//                             </text>
//                             {/* Kind badge */}
//                             <rect
//                                 x={pos.x + COL_W - 46} y={pos.y + 6}
//                                 width={40} height={14} rx={7}
//                                 fill={color + "22"} stroke={color + "44"} strokeWidth="0.5"
//                             />
//                             <text
//                                 x={pos.x + COL_W - 26} y={pos.y + 13}
//                                 textAnchor="middle" dominantBaseline="central"
//                                 fontSize={8} fontWeight={600} fill={color}
//                                 fontFamily="'JetBrains Mono', monospace"
//                                 letterSpacing="0.04em"
//                             >
//                                 {n.kind?.toUpperCase()}
//                             </text>
//                         </g>
//                     );
//                 })}
//             </svg>
//         </div>
//     );
// };

const FlowDiagramFromAI = ({ diagram, repoData, provider }) => {
    const [selectedNode, setSelectedNode] = useState(null);

    if (!diagram) return (
        <div style={{ color: "var(--text2)", fontSize: 13, textAlign: "center", padding: "60px 20px", fontFamily: "var(--font-mono)" }}>
            <div style={{ fontSize: 28, marginBottom: 10, opacity: 0.3 }}>⬡</div>
            Flow diagram will appear after analysis.
        </div>
    );

    const { nodes = [], edges = [] } = diagram;
    if (!nodes.length) return null;

    const COL_W = 170, ROW_H = 90, PAD_X = 40, PAD_Y = 40;

    const layers = {};
    nodes.forEach(n => {
        if (!layers[n.layer]) layers[n.layer] = [];
        layers[n.layer].push(n);
    });

    const rawPos = {};
    Object.entries(layers).forEach(([layer, ns]) => {
        const l = parseInt(layer, 10);
        ns.forEach((n, i) => {
            rawPos[n.id] = {
                x: PAD_X + l * (COL_W + 60),
                y: i * ROW_H - ((ns.length - 1) * ROW_H) / 2,
            };
        });
    });

    const allYs = Object.values(rawPos).map(p => p.y);
    const yShift = PAD_Y - Math.min(...allYs);
    const positions = {};
    Object.keys(rawPos).forEach(id => {
        positions[id] = { x: rawPos[id].x, y: rawPos[id].y + yShift };
    });

    const maxLayer = Math.max(...nodes.map(n => n.layer));
    const maxY = Math.max(...Object.values(positions).map(p => p.y));
    const W = PAD_X * 2 + (maxLayer + 1) * (COL_W + 60);
    const H = Math.max(maxY + 56 + PAD_Y, 260);

    return (
        <div style={{ position: "relative" }}>
            <div style={{ fontSize: 11, color: "#5d6480", marginBottom: 12, fontFamily: "'JetBrains Mono', monospace", display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: "var(--accent)", fontSize: 12 }}>↗</span>
                Click any node for deep AI explanation
            </div>

            <div style={{ width: "100%", overflowX: "auto", position: "relative", minHeight: H }}>
                <svg width={Math.max(W, 400)} height={H} viewBox={`0 0 ${Math.max(W, 400)} ${H}`}>
                    <defs>
                        <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M1 1L9 5L1 9" fill="none" stroke="context-stroke" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </marker>
                    </defs>

                    {/* Grid lines */}
                    {Array.from({ length: maxLayer + 2 }).map((_, i) => (
                        <line key={i}
                            x1={PAD_X + i * (COL_W + 60) - 20} y1={0}
                            x2={PAD_X + i * (COL_W + 60) - 20} y2={H}
                            stroke="rgba(255,255,255,0.025)" strokeWidth="1" strokeDasharray="4 8" />
                    ))}

                    {/* Edges */}
                    {edges.map((e, i) => {
                        const from = positions[e.from], to = positions[e.to];
                        if (!from || !to) return null;
                        const x1 = from.x + COL_W, y1 = from.y + 24;
                        const x2 = to.x, y2 = to.y + 24;
                        const mx = (x1 + x2) / 2;
                        const fromNode = nodes.find(n => n.id === e.from);
                        const c = NODE_COLORS[fromNode?.kind] || "#5d6480";
                        const highlighted = selectedNode && (e.from === selectedNode.id || e.to === selectedNode.id);
                        return (
                            <g key={i}>
                                <path d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
                                    fill="none" stroke={c} strokeWidth="6" opacity={highlighted ? 0.2 : 0.05} />
                                <path d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
                                    fill="none" stroke={c} strokeWidth="1.5"
                                    strokeDasharray="5 3" opacity={highlighted ? 1 : 0.4}
                                    markerEnd="url(#flow-arrow)" />
                            </g>
                        );
                    })}

                    {/* Nodes */}
                    {nodes.map(n => {
                        const pos = positions[n.id];
                        if (!pos) return null;
                        const color = NODE_COLORS[n.kind] || NODE_COLORS.default;
                        const isSelected = selectedNode?.id === n.id;
                        const NODE_H = 48;

                        return (
                            <g key={n.id} style={{ cursor: "pointer" }}
                                onClick={() => setSelectedNode(isSelected ? null : n)}>
                                {/* Selected glow */}
                                {isSelected && <rect x={pos.x - 5} y={pos.y - 5} width={COL_W + 10} height={NODE_H + 10} rx={14} fill={color} opacity="0.12" />}
                                {/* Drop shadow */}
                                <rect x={pos.x - 1} y={pos.y + 3} width={COL_W + 2} height={NODE_H} rx={10} fill={color} opacity="0.06" />
                                {/* Body */}
                                <rect x={pos.x} y={pos.y} width={COL_W} height={NODE_H} rx={9}
                                    fill={isSelected ? color + "1e" : "rgba(13,15,20,0.96)"}
                                    stroke={color} strokeWidth={isSelected ? 1.5 : 0.7} />
                                {/* Left bar */}
                                <rect x={pos.x} y={pos.y + 10} width={3} height={NODE_H - 20} rx={2} fill={color} />
                                {/* Label */}
                                <text x={pos.x + 14} y={pos.y + 18} dominantBaseline="central"
                                    fontSize={12} fontWeight={600}
                                    fill={isSelected ? color : "#e8eaf0"}
                                    fontFamily="'JetBrains Mono', monospace">
                                    {n.label.length > 16 ? n.label.slice(0, 15) + "…" : n.label}
                                </text>
                                {/* Desc */}
                                <text x={pos.x + 14} y={pos.y + 34} dominantBaseline="central"
                                    fontSize={10} fill="rgba(155,163,188,0.7)" fontFamily="'Sora', sans-serif">
                                    {n.desc?.length > 22 ? n.desc.slice(0, 21) + "…" : n.desc}
                                </text>
                                {/* Kind badge */}
                                <rect x={pos.x + COL_W - 46} y={pos.y + 6} width={40} height={14}
                                    rx={7} fill={color + "1a"} stroke={color + "44"} strokeWidth="0.5" />
                                <text x={pos.x + COL_W - 26} y={pos.y + 13}
                                    textAnchor="middle" dominantBaseline="central"
                                    fontSize={8} fontWeight={700} fill={color}
                                    fontFamily="'JetBrains Mono', monospace" letterSpacing="0.04em">
                                    {n.kind?.toUpperCase()}
                                </text>
                                {/* Hint arrow */}
                                {!isSelected && (
                                    <text x={pos.x + COL_W - 8} y={pos.y + NODE_H - 8}
                                        textAnchor="end" dominantBaseline="central"
                                        fontSize={9} fill={color} opacity="0.5">↗</text>
                                )}
                            </g>
                        );
                    })}
                </svg>

                {/* Slide-in detail panel */}
                {selectedNode && (
                    <NodeDetailPanel
                        key={selectedNode.id}
                        node={selectedNode}
                        repoData={repoData}
                        provider={provider}
                        onClose={() => setSelectedNode(null)}
                    />
                )}
            </div>
        </div>
    );
};

export default FlowDiagramFromAI;