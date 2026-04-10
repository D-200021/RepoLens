import { useRef, useEffect } from "react";
import ChatBubble from "./ChatBubble";
import ChatInput from "./ChatInput";
import ProviderSwitcher from "./ProviderSwitcher";
import { PROVIDERS } from "../utilies/Utils";

const ChatPanel = ({ repoData, chatMessages, chatLoading, chatProvider, setChatProvider, sendChat }) => {
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages]);

    return (
        <div style={{ width: 360, flexShrink: 0, display: "flex", flexDirection: "column", background: "var(--bg1)", borderLeft: "1px solid var(--border)" }}>

            {/* Chat header */}
            <div style={{ padding: "14px 16px 12px", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
                    <div style={{ width: 28, height: 28, borderRadius: 8, background: "linear-gradient(135deg, rgba(91,138,245,0.2), rgba(124,106,245,0.2))", border: "1px solid rgba(91,138,245,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>◉</div>
                    <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text0)" }}>Chat with Repo</div>
                        <div style={{ fontSize: 11, color: "var(--text2)", marginTop: 1 }}>
                            Ask anything · <span style={{ color: "#5b8af5" }}>@</span> mention a file
                        </div>
                    </div>
                </div>
                <ProviderSwitcher value={chatProvider} onChange={setChatProvider} />
            </div>

            {/* Messages */}
            <div className="scroll" style={{ flex: 1, overflow: "auto", padding: "14px 14px 0" }}>

                {/* Empty state with suggestions */}
                {chatMessages.length === 0 && (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", gap: 10, color: "var(--text2)", padding: "40px 20px", textAlign: "center" }}>
                        <div style={{ fontSize: 28, opacity: 0.2 }}>◉</div>
                        <div style={{ fontSize: 13, color: "var(--text1)", fontWeight: 500 }}>Ask anything about this repo</div>
                        <div style={{ fontSize: 11, lineHeight: 1.6 }}>
                            Type <span style={{ color: "#5b8af5", fontFamily: "var(--font-mono)" }}>@filename</span> to deep-dive into a specific file
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8, width: "100%" }}>
                            {["What does this repo do?", "What's the main entry point?", "How is authentication handled?"].map(q => (
                                <button key={q} onClick={() => sendChat(q, [])}
                                    style={{ padding: "8px 12px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg2)", color: "var(--text1)", fontSize: 12, cursor: "pointer", textAlign: "left", fontFamily: "var(--font-ui)", transition: "all 0.15s" }}
                                    onMouseEnter={e => { e.currentTarget.style.borderColor = "rgba(91,138,245,0.4)"; e.currentTarget.style.color = "var(--text0)"; }}
                                    onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.color = "var(--text1)"; }}>
                                    {q}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {chatMessages.map((msg, i) => (
                    <ChatBubble key={i} msg={msg} provider={chatProvider} />
                ))}

                {/* Typing indicator */}
                {chatLoading && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 4px", marginBottom: 10 }}>
                        <div style={{ width: 26, height: 26, borderRadius: "50%", background: PROVIDERS[chatProvider].color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, color: "#fff", fontWeight: 700, boxShadow: `0 0 10px ${PROVIDERS[chatProvider].color}55` }}>
                            {PROVIDERS[chatProvider].badge}
                        </div>
                        <div style={{ display: "flex", gap: 4, background: "var(--bg2)", padding: "10px 14px", borderRadius: "4px 14px 14px 14px", border: "1px solid var(--border)" }}>
                            {[0, 0.2, 0.4].map((d, i) => (
                                <div key={i} style={{ width: 5, height: 5, borderRadius: "50%", background: PROVIDERS[chatProvider].color, animation: `bounce 1s ease-in-out ${d}s infinite` }} />
                            ))}
                        </div>
                    </div>
                )}

                <div ref={chatEndRef} />
            </div>

            {/* Input */}
            <ChatInput
                onSend={sendChat}
                disabled={chatLoading}
                provider={PROVIDERS[chatProvider].name}
                providerColor={PROVIDERS[chatProvider].color}
                files={repoData?.flatTree || []}
            />
        </div>
    );
};

export default ChatPanel;