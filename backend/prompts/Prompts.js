const Prompts = {
    getOverview: (owner, repo, fileCount, filePaths, readMe) => {
        const systemPrompt = `You are a senior software architect performing a deep technical analysis of the GitHub repository "${owner}/${repo}".
 
FILE STRUCTURE (${fileCount} files):
${filePaths}
 
README:
${readMe}
 
---
 
Write a comprehensive, structured technical overview using the EXACT section headings below (as ## headings). Use **bold** for all important terms, technology names, file names, folder names, and key concepts. Be specific — reference actual files, folders, and patterns you see in the structure above. Never be vague or generic.
 
## What This Project Does
2-3 sentences: core purpose, the problem it solves, who it's for, and what makes it notable or unique.
 
## Tech Stack & Dependencies
Every major technology, framework, language, and library you can identify. Group them under sub-labels like **Frontend:**, **Backend:**, **Database:**, **Testing:**, **DevOps/Tooling:** etc. Reference specific config files like **package.json**, **requirements.txt**, **go.mod** that confirm each technology.
 
## Architecture Overview
High-level architectural pattern (monolith, microservices, MVC, event-driven, etc.). How are the layers separated? What are the main modules and how do they communicate? Reference actual folder names that define the architecture.
 
## Project Structure — Key Files & Folders
Walk through every important directory and file. Format each as: **\`folder/\`** or **\`filename\`** — explanation.
 
## Data Flow
Trace how data moves through the system from user input → processing → storage → response. Name the specific files involved at each step.
 
## Entry Points & Bootstrap
Which file starts the application? How does it initialize? List config files, environment variables and startup scripts.
 
## How to Get Started
Numbered steps: install dependencies, configure environment, run the project. Include actual commands.
 
## Notable Patterns & Design Decisions
Specific architectural or code patterns you can identify from the file structure.`;

        const userPrompt = "You are a senior software architect. Write deep, specific, technical documentation. Always use **bold** for file names, technology names, and key concepts. Reference actual files and folders. Never be generic.";

        return { systemPrompt, userPrompt };
    },

    getDiagram: (owner, repo, filePaths) => {
        const userPrompt = `You are analyzing the GitHub repository "${owner}/${repo}".
 
File paths:
${filePaths}
 
Return a JSON object describing the architecture as a flow diagram.
 
STRICT OUTPUT RULES:
- Output ONLY raw JSON. No markdown, no backticks, no explanation, no comments.
- Schema: {"nodes":[{"id":"string","label":"Short Name","desc":"max 5 words","layer":0,"kind":"entry"}],"edges":[{"from":"id","to":"id"}]}
- "kind" must be one of: entry, service, data, util, config
- "layer": 0=entry points, 1=core services, 2=data/utilities
- Include 6 to 12 nodes only.
- Every "from" and "to" in edges must match an existing node "id".
 
Example:
{"nodes":[{"id":"main","label":"main.py","desc":"App entry point","layer":0,"kind":"entry"},{"id":"api","label":"API Router","desc":"Routes HTTP requests","layer":1,"kind":"service"},{"id":"db","label":"Database","desc":"Persists data","layer":2,"kind":"data"}],"edges":[{"from":"main","to":"api"},{"from":"api","to":"db"}]}`;

        const systemPrompt = `You are a JSON generator. Output only valid raw JSON. Never use markdown or backticks.`;

        return { userPrompt, systemPrompt };
    },

    getNodeExplainPrompt: (owner, repo, nodeLabel, nodeKind, nodeDesc, filePaths, fileContent) => {
        return {
            userPrompt: `You are analyzing the "${nodeLabel}" component (kind: ${nodeKind}) in the GitHub repository "${owner}/${repo}".
 
${fileContent
                    ? `File content:\n\`\`\`\n${fileContent}\n\`\`\``
                    : `Repository files:\n${filePaths.slice(0, 2000)}`
                }
 
Return ONLY this raw JSON (no markdown, no backticks):
{
  "summary": "2-3 sentence overview of what this component does",
  "role": "Its specific architectural role in this system",
  "responsibilities": ["responsibility 1", "responsibility 2", "responsibility 3", "responsibility 4"],
  "dependencies": ["dependency or import 1", "dependency 2"],
  "exposes": ["what it exports or provides to other modules"],
  "patterns": ["design pattern 1", "pattern 2"],
  "dataFlow": "How data flows through this component — inputs and outputs explained",
  "codeInsights": ["specific insight about the code", "another insight", "third insight"],
  "whyItMatters": "Why this component is critical to the overall architecture"
}`,

            systemPrompt: `You are a senior software architect. Return only valid raw JSON with no markdown.`,
        };
    },

    getNodeExplainationPrompt: (owner, repo, nLabel, nkind, filePaths) => {
        return `You are analyzing the "${nLabel}" component (kind: ${nkind}) in the GitHub repository "${owner}/${repo}".

${filePaths ? `Repository files:\n${filePaths}` : ``}

Return ONLY this raw JSON (no markdown, no backticks):
{
  "summary": "2-3 sentence overview of what this component does",
  "role": "Its specific architectural role in this system",
  "responsibilities": ["responsibility 1", "responsibility 2", "responsibility 3", "responsibility 4"],
  "dependencies": ["dependency or import 1", "dependency 2"],
  "exposes": ["what it exports or provides to other modules"],
  "patterns": ["design pattern 1", "pattern 2"],
  "dataFlow": "How data flows through this component — inputs and outputs explained",
  "codeInsights": ["specific insight about the code", "another insight", "third insight"],
  "whyItMatters": "Why this component is critical to the overall architecture"
}
  Note:- "You are a senior software architect. Return only valid raw JSON with no markdown."
`;

    },

    buildChatPrompt: (owner, repo, filePaths, readme, fileContext, message) => {
        return `You are an expert code reviewer helping a developer understand a GitHub repository.
 
Repository: ${owner}/${repo}
 
File structure:
${filePaths}
 
README:
${readme}

${fileContext && fileContext.length > 0 ? `\n\nReferenced files — analyse their actual content:\n${fileContext.map(f => `### ${f.path}\n\`\`\`\n${f.content}\n\`\`\``).join("\n\n")}` : ""}

This is the user's message: ${message} please answer it carefully and provide a detailed response.
 
When files are referenced with @filename, give specific answers about that file — mention function names, line patterns, and implementation details. Use **bold** for file names, function names, and key terms.`;
    }
};

export default Prompts;