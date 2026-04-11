export const fetchTree = async (owner, repo) => {
    try {
        const r = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`
        );
        if (!r.ok) throw new Error("Cannot fetch repo tree. Check URL or rate limit.");
        const d = await r.json();
        const data = d.tree || [];
        return data;
    } catch (error) {
        console.log(error);
        return [];
    }
}

export const fetchTreeUI = async (req, res) => {
    try {
        const { owner, repo } = req.body;
        const r = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`
        );
        if (!r.ok) throw new Error("Cannot fetch repo tree. Check URL or rate limit.");
        const d = await r.json();
        const data = d.tree || [];
        res.status(200).json(data);
    } catch (error) {
        console.log(error);
        res.status(500).json({ error: "Internal server error" });
    }
}

export const fetchReadme = async (owner, repo) => {
    try {
        const r = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/README.md`
        );
        if (!r.ok) {
            return "No Data Found";
        } else {
            const data = await r.text();
            return data;
        }
    } catch (error) {
        console.log(error);
        return "No Data Found";
    }
}

export const fetchFileContent = async (req, res) => {
    try {
        const { owner, repo, path } = req.body;

        const r = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${path}`
        );
        if (!r.ok) return null;
        const text = await r.text();
        const data = text.slice(0, 4000);
        res.status(200).json(data);
    } catch (error) {
        console.log(error);
    }
}

export const fetchFileContentBE = async (owner, repo, path) => {
    try {
        const r = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/${path}`
        );
        if (!r.ok) return null;
        const text = await r.text();
        return text;
    } catch (error) {
        console.log(error);
        return null;
    }
}