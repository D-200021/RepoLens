export const fetchTree = async (req, res) => {
    try {
        const { owner, repo } = req.body

        const r = await fetch(
            `https://api.github.com/repos/${owner}/${repo}/git/trees/HEAD?recursive=1`
        );
        if (!r.ok) throw new Error("Cannot fetch repo tree. Check URL or rate limit.");
        const d = await r.json();
        const data = d.tree || [];
        res.status(200).json(data);
    } catch (error) {
        console.log(error);
    }
}

export const fetchReadme = async (req, res) => {
    try {
        const { owner, repo } = req.body;
        const r = await fetch(
            `https://raw.githubusercontent.com/${owner}/${repo}/HEAD/README.md`
        );
        if (!r.ok) {
            res.status(404).json("No Data Found");
        } else {
            const data = await r.text();
            res.status(200).json(data);
        }



    } catch (error) {
        console.log(error);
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