import express from "express";
import dotenv from "dotenv";
import AiRoute from "./routes/ai.routes.js";
import gitRoute from "./routes/git.routes.js"
import authRoute from "./routes/auth.routes.js"
import connectToDB from "./db/connectToDB.js";
import cluster from "cluster";
import os from "os";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const cups = os.cpus().length;

export const ai = new GoogleGenAI({
    apiKey: process.env.VITE_GEMINI_API_KEY
});

app.use(express.json());
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/git", gitRoute);
app.use("/api/v1/ai", AiRoute);


app.get("/", (req, res) => {
    res.send("Welcome to the API");
});

// if (cluster.isPrimary) {
//     for (let i = 0; i < cups; i++) {
//         cluster.fork();
//     }

//     cluster.on("exit", (worker, code, signal) => {
//         console.log(`Worker ${worker.process.pid} died`);
//         cluster.fork();
//     });
// } else {
app.listen(PORT, () => {
    connectToDB();
    console.log(`Server is running on http://localhost:${PORT}`);
});
// }