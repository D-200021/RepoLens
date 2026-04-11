import { useRef, useEffect } from "react";
import ChatBubble from "./ChatBubble";
import ChatInput from "./ChatInput";
import ProviderSwitcher from "./ProviderSwitcher";
import { PROVIDERS } from "../utilies/Utils";
import "../resource/ChatPanel.css";

const ChatPanel = ({ repoData, chatMessages, chatLoading, chatProvider, setChatProvider, sendChat }) => {
    const chatEndRef = useRef(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [chatMessages]);

    return (
        <div className="chat-panel">

            {/* Chat header */}
            <div className="chat-header">
                <div className="chat-header-top">
                    <div className="chat-icon">◉</div>
                    <div>
                        <div className="chat-title">Chat with Repo</div>
                        <div className="chat-subtitle">
                            Ask anything · <span className="mention">@</span> mention a file
                        </div>
                    </div>
                </div>
                <ProviderSwitcher value={chatProvider} onChange={setChatProvider} />
            </div>

            {/* Messages */}
            <div className="chat-messages scroll">

                {/* Empty state */}
                {chatMessages.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-icon">◉</div>
                        <div className="empty-title">Ask anything about this repo</div>
                        <div className="empty-subtitle">
                            Type <span className="mention mono">@filename</span> to deep-dive into a specific file
                        </div>

                        <div className="suggestions">
                            {["What does this repo do?", "What's the main entry point?", "How is authentication handled?"].map(q => (
                                <button
                                    key={q}
                                    onClick={() => sendChat(q, [])}
                                    className="suggestion-btn"
                                >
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
                    <div className="typing-container">
                        <div
                            className="typing-avatar"
                            style={{
                                background: PROVIDERS[chatProvider].color,
                                boxShadow: `0 0 10px ${PROVIDERS[chatProvider].color}55`
                            }}
                        >
                            {PROVIDERS[chatProvider].badge}
                        </div>

                        <div className="typing-bubble">
                            {[0, 0.2, 0.4].map((d, i) => (
                                <div
                                    key={i}
                                    className="typing-dot"
                                    style={{
                                        background: PROVIDERS[chatProvider].color,
                                        animation: `bounce 1s ease-in-out ${d}s infinite`
                                    }}
                                />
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