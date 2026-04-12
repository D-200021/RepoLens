import express from "express";
import dotenv from "dotenv";
import AiRoute from "./routes/ai.routes.js";
import gitRoute from "./routes/git.routes.js"
import authRoute from "./routes/auth.routes.js"
import connectToDB from "./db/connectToDB.js";
import os from "os";
import cors from "cors";
import path from "path";
import rateLimit from "express-rate-limit";
import cluster from "cluster";

dotenv.config();

const allowedOrigins = ["https://repolens-jfro.onrender.com"];
if (process.env.MODE === "DEV") {
    allowedOrigins.push("http://localhost:3000")
}
const app = express();
const PORT = process.env.PORT || 3000;
const cups = os.cpus().length;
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
    max: 10,
    message: "Too many requests from this IP, please try again later."
});

app.use(cors(corsOptions));
app.use((req, res, next) => {
    res.removeHeader("x-powered-by");
    next();
});
app.use(express.json());
app.use(limiter);
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/git", gitRoute);
app.use("/api/v1/ai", AiRoute);

app.get("/", (req, res) => {
    res.send("Welcome to the API");
});

app.use(express.static(path.join(__dirname, "frontend", "dist")));

app.use((req, res) => {
    res.sendFile(
        path.join(__dirname, "frontend", "dist", "index.html")
    );
});
connectToDB();
app.listen(PORT, () => {
    if (cluster.isPrimary) {
        for (let i = 0; i < cups; i++) {
            cluster.fork();
        }

        cluster.on('exit', (worker, code, signal) => {
            console.log(`Worker ${worker.process.pid} died`);
            cluster.fork(); // Restart worker
        });
    } else {
        // Workers can share any TCP connection
        // In this case it is an HTTP server
        app.listen(PORT, () => {
            console.log(`Worker ${process.pid} started on http://localhost:${PORT}`);
        });
    }
});