import { KEY } from "../hooks/useAuth";
import { jwtDecode } from "jwt-decode";

export const PROVIDERS = {
    gemini: { name: "Gemini", label: "gemini-3-flash-preview", color: "#7F77DD", badge: "G" },
};

export const NODE_COLORS = { entry: "#3B8BD4", service: "#1D9E75", data: "#D85A30", util: "#7F77DD", config: "#BA7517", default: "#888780" };

export const tabs = [
    { id: "overview", label: "Overview", icon: "◎" },
    { id: "diagram", label: "Flow Diagram", icon: "⬡" },
    { id: "files", label: "Explorer", icon: "⊞" },
];


export const buildNestedTree = (flatItems) => {
    const root = {};
    for (const item of flatItems) {
        const parts = item.path.split("/");
        let cur = root;
        for (let i = 0; i < parts.length; i++) {
            const p = parts[i];
            if (!cur[p]) cur[p] = { _type: i === parts.length - 1 ? item.type : "tree", _path: item.path, _children: {} };
            cur = cur[p]._children;
        }
    }
    return root;
}

export const parseDiagram = (raw) => {
    if (!raw || typeof raw !== "string") return null;
    const attempts = [
        () => JSON.parse(raw.trim()),
        () => JSON.parse(raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim()),
        () => { const m = raw.match(/\{[\s\S]*\}/); if (m) return JSON.parse(m[0]); throw new Error(); },
        () => { const i = raw.indexOf("{"); if (i !== -1) return JSON.parse(raw.slice(i)); throw new Error(); },
    ];
    for (const fn of attempts) {
        try { const p = fn(); if (isValidDiagram(p)) return p; } catch (_) { }
    }
    return null;
}

export const isValidDiagram = (obj) => {
    if (!obj || typeof obj !== "object") return false;
    if (!Array.isArray(obj.nodes) || !obj.nodes.length) return false;
    if (!Array.isArray(obj.edges)) return false;
    const VALID = ["entry", "service", "data", "util", "config", "default"];
    const ids = new Set();
    for (const n of obj.nodes) {
        if (!n.id || !n.label) return false;
        if (typeof n.layer !== "number") n.layer = 0;
        if (!VALID.includes(n.kind)) n.kind = "default";
        if (!n.desc) n.desc = "";
        ids.add(n.id);
    }
    obj.edges = obj.edges.filter(e => e.from && e.to && ids.has(e.from) && ids.has(e.to));
    return true;
}

export const callAI = async (provider, owner, repo, fileCount, filePaths, readme) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY)
        const response = await fetch("/api/v1/ai/overview", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                provider,
                owner,
                repo,
                fileCount,
                filePaths,
                readme
            })
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }

}

export const callOverView = async (provider, owner, repo) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY);
        const data = jwtDecode(AUTH_TOKEN.value);
        const response = await fetch("/api/v1/ai/overview", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                provider,
                owner,
                repo,
                email: data.email
            })
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }

}

export const callDiagram = async (provider, owner, repo) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY);
        const data = jwtDecode(AUTH_TOKEN.value);
        const response = await fetch("/api/v1/ai/diagram", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                provider,
                owner,
                repo,
                email: data.email
            })
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }

}

export const callChat = async (provider, owner, repo, paths, message) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY);
        const data = jwtDecode(AUTH_TOKEN.value);
        const response = await fetch("/api/v1/ai/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                provider,
                owner,
                repo,
                paths,
                message,
                email: data.email
            })
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }
}

export const callNodeExplaination = async (provider, owner, repo, nodeLabel, nodeKind) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY);
        const data = jwtDecode(AUTH_TOKEN.value);
        const response = await fetch("/api/v1/ai/node-explaination", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                provider,
                owner,
                repo,
                nodeLabel,
                nodeKind,
                email: data.email
            })
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }
}

export const validateUserByJWT = async () => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY);
        const response = await fetch("/api/v1/auth/validate-user-by-jwt", {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            }
        })
        return response.json();
    } catch (error) {
        throw new Error(error.message || "AI error");
    }
}

// ── Utility: parse GitHub URL ─────────────────────────────────────────────
export const parseGitHubUrl = (url) => {
    const m = url.match(/github\.com\/([^/]+)\/([^/\s?#]+)/);
    if (!m) return null;
    return { owner: m[1], repo: m[2].replace(/\.git$/, "") };
}

export const fetchTree = async (owner, repo) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY)
        const res = await fetch("/api/v1/git/fetchtree", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                owner,
                repo
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    } catch (error) {
        throw new Error(error.message || "Tree error");
    }
}

export const fetchReadme = async (owner, repo) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY)
        const res = await fetch("/api/v1/git/fetchreadme", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                owner,
                repo
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    } catch (error) {
        throw new Error(error.message || "Readme error");
    }
}

export const fetchFileContent = async (owner, repo, path) => {
    try {
        const AUTH_TOKEN = await cookieStore.get(KEY)
        const res = await fetch("/api/v1/git/fetchfilecontent", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + AUTH_TOKEN.value
            },
            body: JSON.stringify({
                owner,
                repo,
                path
            })
        })
        const parsedRes = await res.json();
        return parsedRes;
    } catch (error) {
        throw new Error(error.message || "File content error");
    }
}

