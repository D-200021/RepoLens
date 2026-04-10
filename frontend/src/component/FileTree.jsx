import { useState } from "react";

// ── Icons ─────────────────────────────────────────────────────────────────
const FileIcon = ({ ext }) => {
    const map = {
        js: { color: "#f5a623", label: "JS" },
        jsx: { color: "#5b8af5", label: "JSX" },
        ts: { color: "#5b8af5", label: "TS" },
        tsx: { color: "#7c6af5", label: "TSX" },
        py: { color: "#3dd68c", label: "PY" },
        json: { color: "#f5a623", label: "{}" },
        md: { color: "#9ba3bc", label: "MD" },
        css: { color: "#2dd4bf", label: "CSS" },
        html: { color: "#f5566b", label: "HTM" },
        yml: { color: "#f5a623", label: "YML" },
        yaml: { color: "#f5a623", label: "YML" },
        sh: { color: "#3dd68c", label: "SH" },
        env: { color: "#f5a623", label: "ENV" },
        go: { color: "#2dd4bf", label: "GO" },
        rs: { color: "#f5566b", label: "RS" },
        java: { color: "#f5a623", label: "JAV" },
        rb: { color: "#f5566b", label: "RB" },
        php: { color: "#7c6af5", label: "PHP" },
        vue: { color: "#3dd68c", label: "VUE" },
        svelte: { color: "#f5566b", label: "SVE" },
    };
    const e = ext?.toLowerCase();
    const info = map[e] || { color: "#5d6480", label: "·" };
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: 22, height: 16, borderRadius: 3, fontSize: 8, fontWeight: 700,
            fontFamily: "var(--font-mono)", letterSpacing: "0.02em", flexShrink: 0,
            background: info.color + "22", color: info.color, border: `1px solid ${info.color}33`,
        }}>
            {info.label}
        </span>
    );
};

const FolderIcon = ({ open }) => (
    <span style={{ fontSize: 12, color: open ? "#f5a623" : "#5d6480", flexShrink: 0, transition: "color 0.15s" }}>
        {open ? "▾" : "▸"}
    </span>
);

// ── Single file/folder row ────────────────────────────────────────────────
function FileRow({ name, item, depth, onSelect, selectedPath }) {
    // Each node has its OWN open state — fixing the "expand all" bug
    const [open, setOpen] = useState(depth < 1);
    const isDir = item._type === "tree";
    const isSelected = item._path === selectedPath;
    const ext = isDir ? null : name.split(".").pop();

    return (
        <div>
            <div
                className={`file-row${isSelected ? " selected" : ""}`}
                style={{ paddingLeft: 8 + depth * 14 }}
                onClick={() => {
                    if (isDir) setOpen(o => !o);
                    else onSelect(item._path);
                }}
            >
                {isDir
                    ? <FolderIcon open={open} />
                    : <span style={{ width: 12, flexShrink: 0 }} />
                }
                {!isDir && <FileIcon ext={ext} />}
                <span style={{
                    overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                    color: isSelected ? "var(--accent)" : isDir ? "var(--text0)" : "var(--text1)",
                    fontWeight: isDir ? 500 : 400,
                }}>
                    {name}
                </span>
            </div>

            {isDir && open && (
                <FileTreeInner
                    node={item._children}
                    depth={depth + 1}
                    onSelect={onSelect}
                    selectedPath={selectedPath}
                />
            )}
        </div>
    );
}

// ── Inner renderer (avoids hook-in-loop) ─────────────────────────────────
function FileTreeInner({ node, depth, onSelect, selectedPath }) {
    const entries = Object.entries(node).sort(([, a], [, b]) => {
        if (a._type === "tree" && b._type !== "tree") return -1;
        if (a._type !== "tree" && b._type === "tree") return 1;
        return 0;
    });

    return (
        <div>
            {entries.map(([name, item]) => (
                <FileRow
                    key={item._path || name}
                    name={name}
                    item={item}
                    depth={depth}
                    onSelect={onSelect}
                    selectedPath={selectedPath}
                />
            ))}
        </div>
    );
}

// ── Public export ─────────────────────────────────────────────────────────
export default function FileTree({ node, onSelect, selectedPath }) {
    return <FileTreeInner node={node} depth={0} onSelect={onSelect} selectedPath={selectedPath} />;
}