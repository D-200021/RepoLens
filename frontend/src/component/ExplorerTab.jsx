import FileTree from "./FileTree";
import Editor from "@monaco-editor/react";

const ExplorerTab = ({ repoData, selectedFile, fileLoading, fileContent, onFileSelect }) => {

    const getFileExtension = (ext) => {
        switch (ext) {
            case "js":
                return "javascript";
            case "jsx":
                return "javascriptreact";
            case "ts":
                return "typescript";
            case "tsx":
                return "typescriptreact";
            case "css":
                return "css";
            case "html":
                return "html";
            case "json":
                return "json";
            case "md":
                return "markdown";
            case "txt":
                return "plaintext";
            case "py":
                return "python";
            case "java":
                return "java";
            case "cpp":
                return "cpp";
            case "c":
                return "c";
            case "h":
                return "cpp";
            case "sh":
                return "shell";
            case "yml":
                return "yaml";
            case "go":
                return "go";
            case "sql":
                return "sql";
            default:
                return "plaintext";
        }
    };

    return (
        <div style={{ display: "flex", height: "100%", animation: "fadeIn 0.3s ease" }}>
            {/* File tree sidebar */}
            <div className="scroll" style={{ width: 260, flexShrink: 0, overflowY: "auto", borderRight: "1px solid var(--border)", background: "var(--bg1)", padding: "12px 8px" }}>
                <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text2)", letterSpacing: "0.08em", textTransform: "uppercase", padding: "0 8px 8px", fontFamily: "var(--font-mono)" }}>
                    Files
                </div>
                <FileTree node={repoData.tree} onSelect={onFileSelect} selectedPath={selectedFile} />
            </div>

            {/* File content */}
            <div className="scroll" style={{ flex: 1, overflow: "auto", background: "var(--bg0)" }}>
                {!selectedFile && (
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", flexDirection: "column", gap: 10, color: "var(--text2)" }}>
                        <div style={{ fontSize: 32, opacity: 0.3 }}>⊞</div>
                        <div style={{ fontSize: 13 }}>Select a file to view its contents</div>
                    </div>
                )}

                {selectedFile && fileLoading && (
                    <div style={{ padding: 24 }}>
                        {[80, 60, 90, 50, 70].map((w, i) => (
                            <div key={i} className="skeleton" style={{ height: 14, width: `${w}%`, marginBottom: 10 }} />
                        ))}
                    </div>
                )}

                {selectedFile && !fileLoading && (
                    <div style={{ padding: 0, width: "100%", height: "100%" }}>
                        {/* Sticky file header */}
                        <div style={{ padding: "10px 20px", background: "var(--bg1)", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8, position: "sticky", top: 0, zIndex: 1 }}>
                            <span style={{ fontSize: 11, color: "var(--text2)" }}>◈</span>
                            <span style={{ fontSize: 12, fontFamily: "var(--font-mono)", color: "var(--text1)", flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{selectedFile}</span>
                            <span style={{ fontSize: 10, color: "var(--text2)", background: "var(--bg3)", padding: "2px 8px", borderRadius: 10, flexShrink: 0 }}>
                                {selectedFile.split(".").pop()?.toUpperCase()}
                            </span>
                        </div>
                        <Editor
                            value={fileContent || ""}
                            language={getFileExtension(selectedFile.split(".").pop())}
                            theme="vs-dark"
                            options={{
                                readOnly: true,
                                minimap: { enabled: false },
                                fontSize: 12.5,
                                lineNumbers: "on",
                                scrollBeyondLastLine: false,
                                wordWrap: "on",
                                minimap: { enabled: true },
                                bracketPairColorization: { enabled: true },
                                guides: { bracketPairs: true, highlightActiveBracketPair: true },
                                contextmenu: true
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}

export default ExplorerTab;