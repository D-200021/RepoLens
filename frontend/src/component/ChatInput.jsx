import { useState, useRef, useCallback } from "react";

export default function ChatInput({ onSend, disabled, provider, providerColor, files = [] }) {
    const [value, setValue] = useState("");
    const [mentionQuery, setMentionQuery] = useState(null); // null = closed, string = query
    const [mentionStart, setMentionStart] = useState(-1);  // cursor position where @ was typed
    const [activeIndex, setActiveIndex] = useState(0);
    const [mentionedFiles, setMentionedFiles] = useState([]); // confirmed @-mentioned files
    const textareaRef = useRef(null);

    // Detect @ typing
    const handleChange = (e) => {
        const val = e.target.value;
        const cursor = e.target.selectionStart;
        setValue(val);

        // Find if we're inside an @mention
        const textUpToCursor = val.slice(0, cursor);
        const atMatch = textUpToCursor.match(/@([\w./\-]*)$/);
        if (atMatch) {
            setMentionQuery(atMatch[1]);
            setMentionStart(cursor - atMatch[0].length);
            setActiveIndex(0);
        } else {
            setMentionQuery(null);
        }
    };

    const filteredFiles = mentionQuery !== null
        ? files.filter(f => f.path.toLowerCase().includes(mentionQuery.toLowerCase())).slice(0, 8)
        : [];

    const selectMention = useCallback((file) => {
        const filename = file.path.split("/").pop();
        const before = value.slice(0, mentionStart);
        const after = value.slice(textareaRef.current?.selectionStart || value.length);
        const newVal = before + `@${filename} ` + after;
        setValue(newVal);
        setMentionQuery(null);

        // Add to chips if not already added
        setMentionedFiles(prev => prev.find(f => f.path === file.path) ? prev : [...prev, file]);

        // Refocus
        setTimeout(() => {
            if (textareaRef.current) {
                const pos = before.length + filename.length + 2;
                textareaRef.current.focus();
                textareaRef.current.setSelectionRange(pos, pos);
            }
        }, 0);
    }, [value, mentionStart]);

    const removeMention = (path) => {
        setMentionedFiles(prev => prev.filter(f => f.path !== path));
        const filename = path.split("/").pop();
        setValue(prev => prev.replace(`@${filename}`, "").replace(`@${filename} `, ""));
    };

    const handleKeyDown = (e) => {
        if (mentionQuery !== null && filteredFiles.length > 0) {
            if (e.key === "ArrowDown") { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, filteredFiles.length - 1)); return; }
            if (e.key === "ArrowUp") { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); return; }
            if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); selectMention(filteredFiles[activeIndex]); return; }
            if (e.key === "Escape") { setMentionQuery(null); return; }
        }
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleSend = () => {
        if (!value.trim() || disabled) return;
        onSend(value.trim(), mentionedFiles);
        setValue("");
        setMentionedFiles([]);
        setMentionQuery(null);
    };

    const MentionDropdown = ({ files, query, position, onSelect, activeIndex }) => {
        const filtered = files
            .filter(f => f.path.toLowerCase().includes(query.toLowerCase()))
            .slice(0, 8);

        if (!filtered.length) return null;

        const extColor = (path) => {
            const ext = path.split(".").pop()?.toLowerCase();
            const map = {
                js: "#f5a623", jsx: "#5b8af5", ts: "#5b8af5", tsx: "#7c6af5",
                py: "#3dd68c", json: "#f5a623", md: "#9ba3bc", css: "#2dd4bf",
                html: "#f5566b", yml: "#f5a623", yaml: "#f5a623", go: "#2dd4bf",
                rs: "#f5566b", rb: "#f5566b", vue: "#3dd68c", sh: "#3dd68c",
            };
            return map[ext] || "#5d6480";
        };

        return (
            <div style={{
                position: "absolute",
                bottom: "calc(100% + 8px)",
                left: 0, right: 0,
                background: "#0d0f14",
                border: "1px solid rgba(91,138,245,0.3)",
                borderRadius: 10,
                overflow: "hidden",
                boxShadow: "0 -8px 32px rgba(0,0,0,0.5), 0 0 0 1px rgba(91,138,245,0.1)",
                zIndex: 100,
                animation: "mentionFadeIn 0.15s ease",
            }}>
                <style>{`
                @keyframes mentionFadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
                .mention-item { display: flex; align-items: center; gap: 10px; padding: 9px 12px; cursor: pointer; transition: background 0.1s; border-bottom: 1px solid rgba(255,255,255,0.04); }
                .mention-item:last-child { border-bottom: none; }
                .mention-item:hover, .mention-item.active { background: rgba(91,138,245,0.12); }
            `}</style>

                {/* Header */}
                <div style={{ padding: "7px 12px 5px", fontSize: 10, fontWeight: 600, color: "#5d6480", letterSpacing: "0.08em", textTransform: "uppercase", fontFamily: "'JetBrains Mono', monospace", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ color: "#5b8af5" }}>@</span> Files — {filtered.length} match{filtered.length !== 1 ? "es" : ""}
                </div>

                {filtered.map((f, i) => {
                    const parts = f.path.split("/");
                    const filename = parts.pop();
                    const dir = parts.join("/");
                    const color = extColor(f.path);
                    const ext = filename.split(".").pop()?.toUpperCase();
                    return (
                        <div key={f.path} className={`mention-item${i === activeIndex ? " active" : ""}`} onMouseDown={() => onSelect(f)}>
                            <span style={{ width: 28, height: 18, borderRadius: 4, background: color + "22", border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 8, fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0, letterSpacing: "0.02em" }}>
                                {ext?.slice(0, 3)}
                            </span>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 12, fontWeight: 500, color: "#e8eaf0", fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                                    {filename}
                                </div>
                                {dir && <div style={{ fontSize: 10, color: "#5d6480", fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{dir}/</div>}
                            </div>
                            <span style={{ fontSize: 9, color: "#3a3f52", fontFamily: "'JetBrains Mono', monospace" }}>↵</span>
                        </div>
                    );
                })}

                <div style={{ padding: "5px 12px", fontSize: 10, color: "#3a3f52", display: "flex", gap: 10, borderTop: "1px solid rgba(255,255,255,0.04)" }}>
                    <span>↑↓ navigate</span>
                    <span>↵ select</span>
                    <span>Esc dismiss</span>
                </div>
            </div>
        );
    }

    function MentionedFileChips({ mentions, onRemove }) {
        if (!mentions.length) return null;
        return (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, padding: "6px 0 2px" }}>
                {mentions.map(f => {
                    const filename = f.path.split("/").pop();
                    return (
                        <div key={f.path} style={{ display: "flex", alignItems: "center", gap: 5, padding: "3px 8px 3px 6px", borderRadius: 6, background: "rgba(91,138,245,0.15)", border: "1px solid rgba(91,138,245,0.3)", fontSize: 11, color: "#5b8af5", fontFamily: "'JetBrains Mono', monospace" }}>
                            <span style={{ fontSize: 10, opacity: 0.7 }}>@</span>
                            {filename}
                            <button onClick={() => onRemove(f.path)} style={{ width: 14, height: 14, borderRadius: "50%", border: "none", background: "rgba(91,138,245,0.2)", color: "#5b8af5", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, padding: 0, lineHeight: 1 }}>✕</button>
                        </div>
                    );
                })}
            </div>
        );
    }

    return (
        <div style={{ padding: "10px 14px 12px", borderTop: "1px solid rgba(255,255,255,0.07)", flexShrink: 0 }}>
            {/* Mentioned file chips */}
            <MentionedFileChips mentions={mentionedFiles} onRemove={removeMention} />

            {/* Input row */}
            <div style={{ position: "relative", display: "flex", gap: 8, marginTop: mentionedFiles.length ? 6 : 0 }}>
                {/* Dropdown */}
                {mentionQuery !== null && (
                    <MentionDropdown
                        files={files}
                        query={mentionQuery}
                        activeIndex={activeIndex}
                        onSelect={selectMention}
                    />
                )}

                {/* Textarea wrapper for highlight overlay */}
                <div style={{ flex: 1, position: "relative" }}>
                    <textarea
                        ref={textareaRef}
                        value={value}
                        onChange={handleChange}
                        onKeyDown={handleKeyDown}
                        placeholder={`Ask ${provider} about the repo… type @ to mention a file`}
                        rows={2}
                        disabled={disabled}
                        style={{
                            width: "100%",
                            padding: "10px 14px",
                            borderRadius: 10,
                            border: mentionQuery !== null ? "1px solid rgba(91,138,245,0.4)" : "1px solid rgba(255,255,255,0.1)",
                            fontSize: 13,
                            fontFamily: "'Sora', sans-serif",
                            background: "rgba(255,255,255,0.04)",
                            color: "#e8eaf0",
                            resize: "none",
                            outline: "none",
                            lineHeight: 1.6,
                            transition: "border-color 0.2s",
                            position: "relative",
                            zIndex: 1,
                        }}
                    />
                    {/* @mention hint if empty */}
                    {!value && (
                        <div style={{ position: "absolute", bottom: 8, right: 12, fontSize: 10, color: "#3a3f52", fontFamily: "'JetBrains Mono', monospace", pointerEvents: "none", zIndex: 2 }}>
                            @ file
                        </div>
                    )}
                </div>

                {/* Send button */}
                <button
                    onClick={handleSend}
                    disabled={disabled || !value.trim()}
                    style={{
                        width: 40, height: 40, alignSelf: "flex-end",
                        borderRadius: 10, border: "none", cursor: disabled || !value.trim() ? "not-allowed" : "pointer",
                        background: value.trim() ? providerColor || "#5b8af5" : "rgba(255,255,255,0.05)",
                        color: value.trim() ? "#fff" : "#5d6480",
                        fontSize: 16, display: "flex", alignItems: "center", justifyContent: "center",
                        transition: "all 0.15s", flexShrink: 0,
                        boxShadow: value.trim() ? `0 4px 14px ${providerColor || "#5b8af5"}44` : "none",
                    }}
                    onMouseEnter={e => value.trim() && !disabled && (e.currentTarget.style.transform = "scale(1.06)")}
                    onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
                >↑</button>
            </div>

            <div style={{ fontSize: 10, color: "#3a3f52", marginTop: 6, textAlign: "center", fontFamily: "'JetBrains Mono', monospace" }}>
                ↵ send &nbsp;·&nbsp; shift+↵ newline &nbsp;·&nbsp; @ mention file
            </div>
        </div>
    );
}