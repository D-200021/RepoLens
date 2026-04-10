import OverviewData from "../modals/overviewData.modal.js";
import Diagram from "../modals/diagram.modal.js";
import Prompts from "../prompts/Prompts.js";
import { ai } from "../index.js";
import { fetchReadme, fetchTree } from "./git.controller.js";

export const getOverviewFromAI = async (req, res) => {
    try {
        const { provider, owner, repo } = req.body;

        if (!owner) {
            return res.status(400).json({ error: "Owner is required" });
        }

        if (!repo) {
            return res.status(400).json({ error: "Repo is required" });
        }

        if (!provider) {
            return res.status(400).json({ error: "Provider is required" });
        }

        const existingOverview = await OverviewData.findOne({ gitOwnerName: owner, gitRepoName: repo });

        if (existingOverview) {
            return res.status(200).json(existingOverview.overviewResponse);
        }

        const tree = await fetchTree(owner, repo);
        const filtered = tree.filter(f => f.type === "blob" && !f.path.startsWith(".git"));
        const filePaths = filtered.map(f => f.path).join("\n");
        const readMe = await fetchReadme(owner, repo);

        const { systemPrompt, userPrompt } = Prompts.getOverview(owner, repo, filtered.length, filePaths, readMe);

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: systemPrompt + " " + userPrompt
        });


        if (response) {
            const overviewData = new OverviewData({
                gitOwnerName: owner,
                gitRepoName: repo,
                overviewResponse: response.text
            });
            await overviewData.save();
        }

        return res.status(200).json(response.text);

    } catch (error) {
        console.log(error);
        res.status(error.status || 500).json({ error: error.message || "Internal server error" });
    }
}

export const getDiagramFromAI = async (req, res) => {
    try {
        debugger;
        const { provider, owner, repo } = req.body;

        if (!provider) {
            return res.status(400).json({ error: "Provider is required" });
        }

        if (!owner) {
            return res.status(400).json({ error: "Owner is required" });
        }

        if (!repo) {
            return res.status(400).json({ error: "Repo is required" });
        }

        const existingDiagram = await Diagram.findOne({ gitOwnerName: owner, gitRepoName: repo });
        if (existingDiagram) {
            return res.status(200).json(existingDiagram.diagramResponse);
        }

        const tree = await fetchTree(owner, repo);
        const filtered = tree.filter(f => f.type === "blob" && !f.path.startsWith(".git"));
        const filePaths = filtered.map(f => f.path).join("\n");

        const { userPrompt, systemPrompt } = Prompts.getDiagram(owner, repo, filePaths);

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: systemPrompt + " " + userPrompt
        });


        if (response) {
            const diagramData = new Diagram({
                gitOwnerName: owner,
                gitRepoName: repo,
                diagramResponse: response.text
            });
            await diagramData.save();
        }

        return res.status(200).json(response.text);

    } catch (error) {
        console.log(error);
        res.status(error.status || 500).json({ error: error.message || "Internal server error" });
    }
}
