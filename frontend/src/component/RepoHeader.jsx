import ProviderSwitcher from "./ProviderSwitcher";
import UserMenu from "./UserMenu";
import { KEY, useAuth } from "../hooks/useAuth";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// ── RepoHeader ────────────────────────────────────────────────────────────
const RepoHeader = ({ url, setUrl, provider, setProvider, loading, loadingStep, analyzeRepo, onUpdateName, onUpdatePassword }) => {

    const { logout, decodeJWT, softDelete } = useAuth();
    const navigate = useNavigate();

    const [userInfo, setUserInfo] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            const user = await decodeJWT();
            setUserInfo(user);
        }
        fetchUser();
    }, [])

    const handleSoftDelete = async () => {
        const apiRes = await softDelete(userInfo.email);
        if (apiRes.success) {
            cookieStore.delete(KEY);
            setUserInfo(null);
            navigate("/");
        } else {
            console.log(apiRes.message);
        }
    }

    return (
        <header style={{
            padding: "0 20px", height: 56,
            background: "var(--bg1)",
            borderBottom: "1px solid var(--border)",
            display: "flex", alignItems: "center", gap: 12, flexShrink: 0,
        }}>
            {/* Logo */}
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 4, flexShrink: 0 }}>
                <div style={{
                    width: 28, height: 28, borderRadius: 8,
                    background: "linear-gradient(135deg, var(--accent), var(--accent2))",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 14, color: "#fff", fontWeight: 700,
                }}>R</div>
                <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text0)", letterSpacing: "-0.02em" }}>RepoLens</span>
            </div>

            {/* URL input */}
            <input
                className="url-input"
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={e => e.key === "Enter" && analyzeRepo()}
                placeholder="https://github.com/owner/repository"
            />
            <ProviderSwitcher value={provider} onChange={setProvider} />
            <button className="analyze-btn" onClick={analyzeRepo} disabled={loading}>
                {loading ? (loadingStep || "Analyzing…") : "Analyze →"}
            </button>

            <UserMenu
                user={userInfo}
                onLogout={logout}
                onUpdateName={onUpdateName}
                onUpdatePassword={onUpdatePassword}
                onDeleteAccount={handleSoftDelete}
            />

        </header>
    )
}

export default RepoHeader;