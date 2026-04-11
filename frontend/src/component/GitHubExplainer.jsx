import { useState, useEffect } from "react";
import { fetchTree, fetchReadme, fetchFileContent, callAI, PROVIDERS, callOverView, callDiagram, callChat } from "../utilies/Utils";
import { parseGitHubUrl } from "../utilies/Utils";
import "../resource/global.css";
import RepoHeader from "./RepoHeader";
import OverviewTab from "./OverviewTab";
import DiagramTab from "./DiagramTab";
import ExplorerTab from "./ExplorerTab";
import ChatPanel from "./ChatPanel";
import { UpdateNameModal, UpdatePasswordModal, DeleteAccountModal } from "./AccountModal";
import { useAuth } from "../hooks/useAuth";
import { buildNestedTree, parseDiagram, tabs } from "../utilies/Utils";
import { KEY } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const GitHubExplainer = () => {
    const { user, authLoading, updateName, updatePassword, deleteAccount } = useAuth();
    const navigate = useNavigate();

    const [url, setUrl] = useState("");
    const [provider, setProvider] = useState("gemini");
    const [loading, setLoading] = useState(false);
    const [loadingStep, setLoadingStep] = useState("");
    const [error, setError] = useState("");
    const [repoData, setRepoData] = useState(null);
    const [selectedFile, setSelectedFile] = useState(null);
    const [fileContent, setFileContent] = useState("");
    const [fileLoading, setFileLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("overview");
    const [chatMessages, setChatMessages] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);
    const [chatProvider, setChatProvider] = useState("gemini");

    // ── Account modal state ───────────────────────────────────────────────
    const [modal, setModal] = useState(null); // null | "name" | "password" | "delete"



    // ── Repo analysis ─────────────────────────────────────────────────────
    const analyzeRepo = async () => {
        const parsed = parseGitHubUrl(url.trim());
        if (!parsed) { setError("Please enter a valid GitHub repository URL."); return; }
        setError(""); setLoading(true); setRepoData(null); setChatMessages([]);

        try {
            setLoadingStep("Fetching file tree…");

            const tree = await fetchTree(parsed.owner, parsed.repo);
            const filtered = tree.filter(f => f.type === "blob" && !f.path.startsWith(".git"));
            const filePaths = filtered.map(f => f.path).join("\n");


            setLoadingStep("Reading README…");

            setLoadingStep("Generating deep overview…");

            const explanation = await callOverView(provider, parsed.owner, parsed.repo);

            setLoadingStep("Building flow diagram…");
            const diagramRaw = await callDiagram(provider, parsed.owner, parsed.repo);

            const diagram = parseDiagram(diagramRaw);
            if (!diagram) console.warn("Diagram parse failed:", diagramRaw);

            setRepoData({ owner: parsed.owner, repo: parsed.repo, explanation, diagram, tree: buildNestedTree(filtered), flatTree: filtered, usedProvider: provider });
            setChatProvider(provider);
            setChatMessages([{ role: "assistant", content: `Hi! I've analyzed **${parsed.owner}/${parsed.repo}** using ${PROVIDERS[provider].name}. Ask me anything about its architecture, code, or how to use it.` }]);
        } catch (e) {
            setError(e.message || "Something went wrong. Check the URL and try again.");
        } finally {
            setLoading(false); setLoadingStep("");
        }
    };

    // ── File select ───────────────────────────────────────────────────────
    const handleFileSelect = async (path) => {
        setSelectedFile(path); setFileLoading(true); setActiveTab("files");
        setFileContent(await fetchFileContent(repoData.owner, repoData.repo, path));
        setFileLoading(false);
    };

    // ── Chat send ─────────────────────────────────────────────────────────
    const sendChat = async (message, mentionedFiles = []) => {
        if (!message.trim() || chatLoading || !repoData) return;
        const userMsg = { role: "user", content: message.trim(), mentions: mentionedFiles };
        setChatMessages(m => [...m, userMsg]);
        setChatLoading(true);
        try {
            // let fileContext = "";
            // if (mentionedFiles.length > 0) {
            //     const contents = await Promise.all(mentionedFiles.map(async f => {
            //         try {
            //             const res = await fetch(`https://raw.githubusercontent.com/${repoData.owner}/${repoData.repo}/HEAD/${f.path}`);
            //             if (!res.ok) return null;
            //             return `### ${f.path}\n\`\`\`\n${(await res.text()).slice(0, 3000)}\n\`\`\``;
            //         } catch (_) { return null; }
            //     }));
            //     const loaded = contents.filter(Boolean);
            //     if (loaded.length) fileContext = `\n\nReferenced files:\n\n${loaded.join("\n\n")}`;
            // }
            // const context = `Repository: ${repoData.owner}/${repoData.repo}\nFiles:\n${repoData.flatTree.slice(0, 80).map(f => f.path).join("\n")}\nREADME:\n${repoData.readme.slice(0, 1500)}`;

            // const reply = await callAI(chatProvider,
            //     [...chatMessages, userMsg].map(m => ({ role: m.role, content: m.content })),
            //     `You are an expert code reviewer.\n\n${context}${fileContext}\n\nUse **bold** for file names, function names, and key terms.`
            // );

            const reply = await callChat(provider, repoData.owner, repoData.repo, mentionedFiles, message);

            setChatMessages(m => [...m, { role: "assistant", content: reply }]);
        } catch (e) {
            setChatMessages(m => [...m, { role: "assistant", content: `⚠ Error: ${e.message}` }]);
        } finally { setChatLoading(false); }
    };



    // ── Auth loading ──────────────────────────────────────────────────────
    if (authLoading) return (
        <div style={{ minHeight: "100vh", background: "var(--bg0)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 36, height: 36, border: "2px solid var(--bg3)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
        </div>
    );

    useEffect(() => {
        const validateuser = async () => {
            const cookies = await cookieStore.get(KEY);
            const apiRes = await fetch("/api/v1/auth/validate-user-by-jwt", {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + cookies.value
                }
            })
            const data = await apiRes.json();
            if (!data.success) {
                navigate("/");
            }
        }
        validateuser();
    }, [])

    return (
        <>
            {/* Account modals */}
            {modal === "name" && <UpdateNameModal user={user} onSave={updateName} onClose={() => setModal(null)} />}
            {modal === "password" && <UpdatePasswordModal onSave={updatePassword} onClose={() => setModal(null)} />}
            {modal === "delete" && <DeleteAccountModal user={user} onDelete={deleteAccount} onClose={() => setModal(null)} />}

            <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "var(--bg0)", fontFamily: "var(--font-ui)" }}>

                {/* Header */}
                <RepoHeader
                    url={url}
                    setUrl={setUrl}
                    provider={provider}
                    setProvider={setProvider}
                    loading={loading}
                    loadingStep={loadingStep}
                    analyzeRepo={analyzeRepo}
                    onUpdateName={() => setModal("name")}
                    onUpdatePassword={() => setModal("password")}
                    onDeleteAccount={() => setModal("delete")}
                />

                {/* Error bar */}
                {error && (
                    <div style={{ background: "rgba(245,86,107,0.1)", color: "var(--red)", fontSize: 13, padding: "10px 20px", borderBottom: "1px solid rgba(245,86,107,0.2)", display: "flex", alignItems: "center", gap: 8 }}>
                        <span>⚠</span> {error}
                    </div>
                )}

                {/* Empty state */}
                {!repoData && !loading && (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
                        <div style={{ width: 72, height: 72, borderRadius: 20, background: "linear-gradient(135deg, rgba(91,138,245,0.15), rgba(124,106,245,0.15))", border: "1px solid rgba(91,138,245,0.2)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32 }}>◈</div>
                        <div style={{ textAlign: "center" }}>
                            <div style={{ fontSize: 18, fontWeight: 600, color: "var(--text0)", marginBottom: 6 }}>Analyze any GitHub repository</div>
                            <div style={{ fontSize: 13, color: "var(--text1)" }}>Get AI-powered explanations, architecture diagrams & file explorer</div>
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 4, flexWrap: "wrap", justifyContent: "center" }}>
                            {[["⬡", "Flow Diagram"], ["◎", "Code Explanation"], ["⊞", "File Explorer"], ["◉", "AI Chat"]].map(([icon, label]) => (
                                <div key={label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text1)", background: "var(--bg2)", padding: "6px 12px", borderRadius: 20, border: "1px solid var(--border)" }}>
                                    <span style={{ color: "var(--accent)" }}>{icon}</span> {label}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Loading */}
                {loading && (
                    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 16 }}>
                        <div style={{ width: 40, height: 40, border: "2px solid var(--bg3)", borderTopColor: "var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                        <div style={{ fontSize: 13, color: "var(--text1)", fontFamily: "var(--font-mono)" }}>{loadingStep}</div>
                        <div style={{ display: "flex", gap: 4 }}>
                            {[0, 0.15, 0.3].map((d, i) => <div key={i} style={{ width: 4, height: 4, borderRadius: "50%", background: "var(--accent)", animation: `pulse 1.2s ease-in-out ${d}s infinite` }} />)}
                        </div>
                    </div>
                )}

                {/* Main layout */}
                {repoData && (
                    <div style={{ flex: 1, display: "flex", overflow: "hidden", minHeight: 0 }}>

                        {/* Left panel */}
                        <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>

                            {/* Repo sub-header + tabs */}
                            <div style={{ padding: "0 20px", background: "var(--bg1)", borderBottom: "1px solid var(--border)", flexShrink: 0 }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 12, paddingBottom: 8 }}>
                                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--green)", boxShadow: "0 0 8px var(--green)" }} />
                                    <a href={`https://github.com/${repoData.owner}/${repoData.repo}`} target="_blank" rel="noreferrer"
                                        style={{ fontSize: 13, fontWeight: 500, color: "var(--text0)", textDecoration: "none", fontFamily: "var(--font-mono)" }}>
                                        <span style={{ color: "var(--text1)" }}>{repoData.owner}</span>
                                        <span style={{ color: "var(--text2)" }}>/</span>
                                        <span style={{ color: "var(--accent)" }}>{repoData.repo}</span>
                                    </a>
                                    <span style={{ fontSize: 10, padding: "2px 8px", borderRadius: 20, fontWeight: 500, background: PROVIDERS[repoData.usedProvider].color + "22", color: PROVIDERS[repoData.usedProvider].color, border: `1px solid ${PROVIDERS[repoData.usedProvider].color}33` }}>
                                        via {PROVIDERS[repoData.usedProvider].name}
                                    </span>
                                </div>
                                <div style={{ display: "flex", gap: 0, borderTop: "1px solid var(--border)" }}>
                                    {tabs.map(t => (
                                        <button key={t.id} className={`tab-btn${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>
                                            <span style={{ marginRight: 5, fontSize: 10 }}>{t.icon}</span>{t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Tab content */}
                            <div className="scroll" style={{ flex: 1, overflow: "auto", background: "var(--bg0)" }}>
                                {activeTab === "overview" && <OverviewTab repoData={repoData} />}
                                {activeTab === "diagram" && <DiagramTab repoData={repoData} chatProvider={chatProvider} />}
                                {activeTab === "files" && <ExplorerTab repoData={repoData} selectedFile={selectedFile} fileLoading={fileLoading} fileContent={fileContent} onFileSelect={handleFileSelect} />}
                            </div>
                        </div>

                        {/* Chat panel */}
                        <ChatPanel
                            repoData={repoData}
                            chatMessages={chatMessages}
                            chatLoading={chatLoading}
                            chatProvider={chatProvider}
                            setChatProvider={setChatProvider}
                            sendChat={sendChat}
                        />
                    </div>
                )}
            </div>
        </>
    );
};

export default GitHubExplainer;