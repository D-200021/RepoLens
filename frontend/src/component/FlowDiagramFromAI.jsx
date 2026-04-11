import { useState } from "react";
import "../resource/FlowDiagramFromAI.css";
import { NODE_COLORS } from "../utilies/Utils";
import NodeDetailPanel from "./NodeDetailPanel";

const FlowDiagramFromAI = ({ diagram, repoData, provider }) => {
    const [selectedNode, setSelectedNode] = useState(null);

    if (!diagram) return (
        <div className="flow-empty">
            <div className="flow-empty-icon">⬡</div>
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
        <div className="flow-root">
            <div className="flow-hint">
                <span className="flow-hint-icon">↗</span>
                Click any node for deep AI explanation
            </div>

            <div className="flow-canvas" style={{ minHeight: H }}>
                <svg width={Math.max(W, 400)} height={H} viewBox={`0 0 ${Math.max(W, 400)} ${H}`}>
                    <defs>
                        <marker id="flow-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                            <path d="M1 1L9 5L1 9" />
                        </marker>
                    </defs>

                    {/* Grid lines */}
                    {Array.from({ length: maxLayer + 2 }).map((_, i) => (
                        <line key={i}
                            className="flow-grid-line"
                            x1={PAD_X + i * (COL_W + 60) - 20} y1={0}
                            x2={PAD_X + i * (COL_W + 60) - 20} y2={H}
                        />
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
                                <path
                                    className="flow-edge-bg"
                                    d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
                                    style={{ stroke: c, opacity: highlighted ? 0.2 : 0.05 }}
                                />
                                <path
                                    className="flow-edge-line"
                                    d={`M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`}
                                    style={{ stroke: c, opacity: highlighted ? 1 : 0.4 }}
                                />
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
                            <g key={n.id}
                                className="flow-node"
                                onClick={() => setSelectedNode(isSelected ? null : n)}>

                                {isSelected && (
                                    <rect
                                        className="flow-node-glow"
                                        x={pos.x - 5}
                                        y={pos.y - 5}
                                        width={COL_W + 10}
                                        height={NODE_H + 10}
                                        rx={14}
                                        style={{ fill: color }}
                                    />
                                )}

                                <rect
                                    className="flow-node-shadow"
                                    x={pos.x - 1}
                                    y={pos.y + 3}
                                    width={COL_W + 2}
                                    height={NODE_H}
                                    rx={10}
                                    style={{ fill: color }}
                                />

                                <rect
                                    className="flow-node-body"
                                    x={pos.x}
                                    y={pos.y}
                                    width={COL_W}
                                    height={NODE_H}
                                    rx={9}
                                    style={{
                                        fill: isSelected ? color + "1e" : "rgba(13,15,20,0.96)",
                                        stroke: color
                                    }}
                                />

                                <rect
                                    className="flow-node-bar"
                                    x={pos.x}
                                    y={pos.y + 10}
                                    width={3}
                                    height={NODE_H - 20}
                                    rx={2}
                                    style={{ fill: color }}
                                />

                                <text
                                    className="flow-node-label"
                                    x={pos.x + 14}
                                    y={pos.y + 18}
                                    style={{ fill: isSelected ? color : "#e8eaf0" }}>
                                    {n.label.length > 16 ? n.label.slice(0, 15) + "…" : n.label}
                                </text>

                                <text
                                    className="flow-node-desc"
                                    x={pos.x + 14}
                                    y={pos.y + 34}>
                                    {n.desc?.length > 22 ? n.desc.slice(0, 21) + "…" : n.desc}
                                </text>

                                <rect
                                    className="flow-node-badge"
                                    x={pos.x + COL_W - 46}
                                    y={pos.y + 6}
                                    width={40}
                                    height={14}
                                    rx={7}
                                    style={{ fill: color + "1a", stroke: color + "44" }}
                                />

                                <text
                                    className="flow-node-badge-text"
                                    x={pos.x + COL_W - 26}
                                    y={pos.y + 13}
                                    style={{ fill: color }}>
                                    {n.kind?.toUpperCase()}
                                </text>

                                {!isSelected && (
                                    <text
                                        className="flow-node-hint"
                                        x={pos.x + COL_W - 8}
                                        y={pos.y + NODE_H - 8}
                                        style={{ fill: color }}>
                                        ↗
                                    </text>
                                )}
                            </g>
                        );
                    })}
                </svg>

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