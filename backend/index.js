import express from "express";
import dotenv from "dotenv";
import AiRoute from "./routes/ai.routes.js";
import gitRoute from "./routes/git.routes.js"
import authRoute from "./routes/auth.routes.js"
import connectToDB from "./db/connectToDB.js";
import os from "os";
import cors from "cors";
import path from "path";
import cluster from "cluster";
import rateLimit from "express-rate-limit";

dotenv.config();

const allowedOrigins = ["https://repolens-jfro.onrender.com"];
if (process.env.MODE === "DEV") {
    allowedOrigins.push("http://localhost:3000")
}
const app = express();
const PORT = process.env.PORT || 3000;
const numCpus = os.cpus().length;
const __dirname = path.resolve();
const corsOptions = {
    origin: (origin, callback) => {
        // Allow GET without origin (browser navigation, health checks)
        if (!origin) return callback(null, true);

        if (allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Origin not allowed"));
        }
    },
    credentials: true
};
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP, please try again later."
});

app.enable('trust proxy', 1);
app.use(cors(corsOptions));
app.use((req, res, next) => {
    res.removeHeader("x-powered-by");
    next();
});
app.use(express.json());
app.use(limiter);
app.use("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/git", gitRoute);
app.use("/api/v1/ai", AiRoute);

app.use(express.static(path.join(__dirname, "frontend", "dist")));

app.use((req, res) => {
    res.sendFile(
        path.join(__dirname, "frontend", "dist", "index.html")
    );
});

if (cluster.isPrimary) {
    console.log(`Primary ${process.pid} is running`);

    // Fork workers
    for (let i = 0; i < numCpus; i++) {
        cluster.fork();
    }

    // Restart worker if it dies
    cluster.on("exit", (worker, code, signal) => {
        console.log(`Worker ${worker.process.pid} died`);
        console.log("Starting a new worker...");
        cluster.fork();
    });

} else {
    app.listen(PORT, () => {
        connectToDB();
        console.log(`Server is running on http://localhost:${PORT}`);
    });
}