import FileTree from "./FileTree";
import Editor from "@monaco-editor/react";
import "../resource/ExplorerTab.css";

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
        <div className="explorer-root">
            <div className="explorer-sidebar scroll">
                <div className="explorer-sidebar-title">
                    Files
                </div>
                <FileTree node={repoData.tree} onSelect={onFileSelect} selectedPath={selectedFile} />
            </div>
            <div className="explorer-content scroll">
                {!selectedFile && (
                    <div className="explorer-empty">
                        <div className="explorer-empty-icon">⊞</div>
                        <div className="explorer-empty-text">
                            Select a file to view its contents
                        </div>
                    </div>
                )}

                {selectedFile && fileLoading && (
                    <div className="explorer-loading">
                        {[80, 60, 90, 50, 70].map((w, i) => (
                            <div key={i} className="skeleton explorer-skeleton" style={{ width: `${w}%` }} />
                        ))}
                    </div>
                )}

                {selectedFile && !fileLoading && (
                    <div className="explorer-editor-wrapper">
                        {/* Sticky file header */}
                        <div className="explorer-header">
                            <span className="explorer-header-icon">◈</span>
                            <span className="explorer-header-path">
                                {selectedFile}
                            </span>
                            <span className="explorer-header-badge">
                                {selectedFile.split(".").pop()?.toUpperCase()}
                            </span>
                        </div>

                        <Editor
                            value={fileContent || ""}
                            language={getFileExtension(selectedFile.split(".").pop())}
                            theme="vs-dark"
                            options={{
                                readOnly: true,
                                minimap: { enabled: true },
                                fontSize: 12.5,
                                lineNumbers: "on",
                                scrollBeyondLastLine: false,
                                wordWrap: "on",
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