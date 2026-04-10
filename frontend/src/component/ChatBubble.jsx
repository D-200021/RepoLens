import { PROVIDERS } from "../utilies/Utils";

// ── Safe markdown + @mention parser ──────────────────────────────────────
// Handles: **bold**, *italic*, `code`, @mentions — in one pass
function parseContent(text) {
    // Guard: must be a non-empty string
    if (!text || typeof text !== "string") return [{ type: "text", value: "" }];

    const parts = [];

    // Combined regex — order matters: bold before italic, code before either
    // Groups: 1=bold, 2=italic, 3=inline-code, 4=@mention
    const regex = /\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|@([\w./\-]+)/g;

    let last = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
        // Push plain text before this match
        if (match.index > last) {
            parts.push({ type: "text", value: text.slice(last, match.index) });
        }

        if (match[1] !== undefined) {
            parts.push({ type: "bold", value: match[1] });
        } else if (match[2] !== undefined) {
            parts.push({ type: "italic", value: match[2] });
        } else if (match[3] !== undefined) {
            parts.push({ type: "code", value: match[3] });
        } else if (match[4] !== undefined) {
            parts.push({ type: "mention", value: match[0], name: match[4] });
        }

        last = match.index + match[0].length;
    }

    // Push any remaining plain text — safe because we checked typeof above
    if (last < text.length) {
        parts.push({ type: "text", value: text.slice(last) });
    }

    return parts;
}

// ── Render a single line with inline formatting ───────────────────────────
function InlineLine({ text }) {
    const parts = parseContent(text);

    return (
        <>
            {parts.map((p, i) => {
                switch (p.type) {
                    case "bold":
                        return (
                            <strong key={i} style={{
                                fontWeight: 700,
                                color: "#e8eaf0",
                            }}>
                                {p.value}
                            </strong>
                        );
                    case "italic":
                        return (
                            <em key={i} style={{
                                fontStyle: "italic",
                                color: "#c4c8d8",
                            }}>
                                {p.value}
                            </em>
                        );
                    case "code":
                        return (
                            <code key={i} style={{
                                fontFamily: "'JetBrains Mono', monospace",
                                fontSize: "0.88em",
                                padding: "1px 6px",
                                borderRadius: 5,
                                background: "rgba(91,138,245,0.12)",
                                border: "1px solid rgba(91,138,245,0.2)",
                                color: "#7eaaff",
                            }}>
                                {p.value}
                            </code>
                        );
                    case "mention":
                        return (
                            <span key={i} style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 3,
                                padding: "1px 6px",
                                borderRadius: 5,
                                background: "rgba(91,138,245,0.2)",
                                border: "1px solid rgba(91,138,245,0.35)",
                                color: "#7eaaff",
                                fontSize: "0.9em",
                                fontFamily: "'JetBrains Mono', monospace",
                                fontWeight: 500,
                            }}>
                                <span style={{ opacity: 0.6, fontSize: "0.85em" }}>@</span>
                                {p.name}
                            </span>
                        );
                    default:
                        return <span key={i}>{p.value}</span>;
                }
            })}
        </>
    );
}

// ── Full message renderer — splits by newline, renders each line ──────────
function MessageContent({ text }) {
    if (!text || typeof text !== "string") return null;

    const lines = text.split("\n");

    // Detect fenced code blocks (``` ... ```)
    const blocks = [];
    let inCode = false;
    let codeLang = "";
    let codeLines = [];

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const fenceMatch = line.match(/^```(\w*)$/);

        if (fenceMatch && !inCode) {
            inCode = true;
            codeLang = fenceMatch[1] || "";
            codeLines = [];
        } else if (line === "```" && inCode) {
            inCode = false;
            blocks.push({ type: "codeblock", lang: codeLang, code: codeLines.join("\n") });
            codeLines = [];
            codeLang = "";
        } else if (inCode) {
            codeLines.push(line);
        } else {
            // Detect headings: ## Heading
            const headingMatch = line.match(/^(#{1,3})\s+(.+)$/);
            if (headingMatch) {
                const level = headingMatch[1].length;
                blocks.push({ type: "heading", level, text: headingMatch[2] });
            } else if (line.trim() === "") {
                blocks.push({ type: "blank" });
            } else {
                blocks.push({ type: "line", text: line });
            }
        }
    }

    // If code block wasn't closed
    if (inCode && codeLines.length) {
        blocks.push({ type: "codeblock", lang: codeLang, code: codeLines.join("\n") });
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {blocks.map((block, i) => {
                switch (block.type) {
                    case "blank":
                        return <div key={i} style={{ height: 6 }} />;

                    case "heading":
                        const sizes = { 1: 15, 2: 14, 3: 13 };
                        return (
                            <div key={i} style={{
                                fontSize: sizes[block.level] || 13,
                                fontWeight: 700,
                                color: "#e8eaf0",
                                marginTop: i > 0 ? 8 : 0,
                                marginBottom: 2,
                            }}>
                                <InlineLine text={block.text} />
                            </div>
                        );

                    case "codeblock":
                        return (
                            <div key={i} style={{
                                margin: "6px 0",
                                borderRadius: 8,
                                overflow: "hidden",
                                border: "1px solid rgba(91,138,245,0.2)",
                            }}>
                                {block.lang && (
                                    <div style={{
                                        padding: "4px 12px",
                                        background: "rgba(91,138,245,0.1)",
                                        fontSize: 10,
                                        fontFamily: "'JetBrains Mono', monospace",
                                        color: "#5b8af5",
                                        borderBottom: "1px solid rgba(91,138,245,0.15)",
                                        letterSpacing: "0.06em",
                                        textTransform: "uppercase",
                                    }}>
                                        {block.lang}
                                    </div>
                                )}
                                <pre style={{
                                    margin: 0,
                                    padding: "12px 14px",
                                    fontSize: 12,
                                    lineHeight: 1.65,
                                    fontFamily: "'JetBrains Mono', monospace",
                                    color: "#c8d8ff",
                                    background: "rgba(13,15,20,0.6)",
                                    overflowX: "auto",
                                    whiteSpace: "pre",
                                }}>
                                    {block.code}
                                </pre>
                            </div>
                        );

                    case "line":
                    default:
                        return (
                            <div key={i} style={{ lineHeight: 1.7 }}>
                                <InlineLine text={block.text} />
                            </div>
                        );
                }
            })}
        </div>
    );
}

// ── ChatBubble ────────────────────────────────────────────────────────────
export default function ChatBubble({ msg, provider }) {
    const isUser = msg.role === "user";
    const p = PROVIDERS[provider] || PROVIDERS.claude;
    const hasMentions = isUser && Array.isArray(msg.mentions) && msg.mentions.length > 0;

    const extColor = (path) => {
        const ext = (path || "").split(".").pop()?.toLowerCase();
        const map = {
            js: "#f5a623", jsx: "#5b8af5", ts: "#5b8af5", tsx: "#7c6af5",
            py: "#3dd68c", json: "#f5a623", md: "#9ba3bc", css: "#2dd4bf",
            html: "#f5566b", yml: "#f5a623", go: "#2dd4bf", rs: "#f5566b",
        };
        return map[ext] || "#5d6480";
    };

    return (
        <div style={{
            display: "flex",
            justifyContent: isUser ? "flex-end" : "flex-start",
            marginBottom: 14,
            alignItems: "flex-end",
            gap: 8,
            animation: "fadeIn 0.2s ease",
        }}>
            {/* AI avatar */}
            {!isUser && (
                <div style={{
                    width: 26, height: 26, borderRadius: "50%",
                    background: p.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, color: "#fff", fontWeight: 700,
                    flexShrink: 0, marginBottom: 2,
                    boxShadow: `0 0 12px ${p.color}55`,
                }}>
                    {p.badge}
                </div>
            )}

            <div style={{
                maxWidth: "80%",
                display: "flex", flexDirection: "column",
                gap: 5,
                alignItems: isUser ? "flex-end" : "flex-start",
            }}>
                {/* @mentioned file chips above bubble */}
                {hasMentions && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 4, justifyContent: "flex-end" }}>
                        {msg.mentions.map(f => {
                            const filename = (f.path || "").split("/").pop();
                            const ext = filename.split(".").pop()?.toLowerCase();
                            const color = extColor(f.path);
                            return (
                                <div key={f.path} style={{
                                    display: "flex", alignItems: "center", gap: 5,
                                    padding: "3px 8px", borderRadius: 6,
                                    background: "rgba(13,15,20,0.8)",
                                    border: `1px solid ${color}44`,
                                    fontSize: 10,
                                    fontFamily: "'JetBrains Mono', monospace",
                                    color,
                                }}>
                                    <span style={{ opacity: 0.6, fontSize: 9 }}>@</span>
                                    {filename}
                                    <span style={{ opacity: 0.4, fontSize: 8 }}>{ext?.toUpperCase()}</span>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Message bubble */}
                <div style={{
                    padding: "10px 14px",
                    borderRadius: isUser ? "14px 14px 4px 14px" : "4px 14px 14px 14px",
                    background: isUser
                        ? "linear-gradient(135deg, #1e2d5a, #1a2448)"
                        : "rgba(255,255,255,0.04)",
                    color: isUser ? "#c8d8ff" : "#c4c8d8",
                    fontSize: 13,
                    lineHeight: 1.7,
                    wordBreak: "break-word",
                    border: isUser
                        ? "1px solid rgba(91,138,245,0.3)"
                        : "1px solid rgba(255,255,255,0.07)",
                    boxShadow: isUser ? "0 2px 12px rgba(30,45,90,0.4)" : "none",
                }}>
                    <MessageContent text={msg.content} />
                </div>
            </div>

            {/* User avatar */}
            {isUser && (
                <div style={{
                    width: 26, height: 26, borderRadius: "50%",
                    background: "rgba(91,138,245,0.15)",
                    border: "1px solid rgba(91,138,245,0.3)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, color: "#5b8af5",
                    flexShrink: 0, marginBottom: 2, fontWeight: 600,
                }}>
                    U
                </div>
            )}
        </div>
    );
}