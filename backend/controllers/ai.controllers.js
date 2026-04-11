import OverviewData from "../modals/overviewData.modal.js";
import Diagram from "../modals/diagram.modal.js";
import Prompts from "../prompts/Prompts.js";
// import { ai } from "../index.js";
import { fetchFileContentBE, fetchReadme, fetchTree } from "./git.controller.js";
import NodeDetails from "../modals/nodeDetails.model.js";
import { GoogleGenAI } from "@google/genai";
import Signup from "../modals/auth.modal.js";

export const getOverviewFromAI = async (req, res) => {
    try {
        const { provider, owner, repo, email } = req.body;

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

        const userData = await Signup.findOne({
            email,
            provider
        });

        const ai = new GoogleGenAI({
            apiKey: userData.apiKey
        });

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: systemPrompt + " " + userPrompt,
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
        const { provider, owner, repo, email } = req.body;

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

        const userData = await Signup.findOne({
            email,
            provider
        });

        const ai = new GoogleGenAI({
            apiKey: userData.apiKey
        });

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: systemPrompt + " " + userPrompt,
            config: {
                temperature: 0.7,
                enableEnhancedCivicAnswers: true
            }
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

export const chatWithAI = async (req, res) => {
    try {
        const { provider, owner, repo, paths, message, email } = req.body;

        if (!provider) {
            return res.status(400).json({ error: "Provider is required" });
        }

        if (!owner) {
            return res.status(400).json({ error: "Owner is required" });
        }

        if (!repo) {
            return res.status(400).json({ error: "Repo is required" });
        }

        if (!paths || !Array.isArray(paths) || paths.length === 0) {
            return res.status(400).json({ error: "Paths array is required and must not be empty" });
        }

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        const contents = [];
        for (const { path } of paths) {
            const content = await fetchFileContentBE(owner, repo, path);
            contents.push({ path, content });
        }

        const tree = await fetchTree(owner, repo);
        const filtered = tree.filter(f => f.type === "blob" && !f.path.startsWith(".git"));
        const filePaths = filtered.map(f => f.path).join("\n");
        const readMe = await fetchReadme(owner, repo);

        const userPrompt = Prompts.buildChatPrompt(owner, repo, filePaths, readMe, contents, message);

        const userData = await Signup.findOne({
            email,
            provider
        });

        const ai = new GoogleGenAI({
            apiKey: userData.apiKey
        });

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: userPrompt,
            config: {
                temperature: 1,
            }
        });

        return res.status(200).json(response.text);

    } catch (error) {
        console.log(error);
        res.status(error.status || 500).json({ error: error.message || "Internal server error" });
    }
}

export const getNodeExplaination = async (req, res) => {
    try {
        debugger;
        const { provider, owner, repo, nodeLabel, nodeKind, email } = req.body;

        if (!provider) {
            return res.status(400).json({ error: "Provider is required" });
        }

        if (!owner) {
            return res.status(400).json({ error: "Owner is required" });
        }

        if (!repo) {
            return res.status(400).json({ error: "Repo is required" });
        }

        if (!nodeLabel) {
            return res.status(400).json({ error: "Node label is required" });
        }

        if (!nodeKind) {
            return res.status(400).json({ error: "Node kind is required" });
        }

        const existingNodelDetails = await NodeDetails.findOne({
            gitOwnerName: owner,
            gitRepoName: repo,
            nodeLabel: nodeLabel,
            nodeKind: nodeKind
        });

        if (existingNodelDetails) {
            return res.status(200).json(existingNodelDetails.nodeExplaination);
        }

        const tree = await fetchTree(owner, repo);
        const filtered = tree.filter(f => f.type === "blob" && !f.path.startsWith(".git"));
        const filePaths = filtered.map(f => f.path).join("\n");

        const prompt = Prompts.getNodeExplainationPrompt(owner, repo, nodeLabel, nodeKind, filePaths);

        const userData = await Signup.findOne({
            email,
            provider
        });

        const ai = new GoogleGenAI({
            apiKey: userData.apiKey
        });

        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: prompt,
        });

        const nodeDetails = new NodeDetails({
            gitOwnerName: owner,
            gitRepoName: repo,
            nodeLabel: nodeLabel,
            nodeKind: nodeKind,
            nodeExplaination: response.text
        });

        await nodeDetails.save();

        return res.status(200).json(response.text);

    } catch (error) {
        console.log(error);
        res.status(error.status || 500).json({ error: error.message || "Internal server error" });
    }
}
