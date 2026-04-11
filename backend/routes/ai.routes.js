import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";
import { chatWithAI, getDiagramFromAI, getNodeExplaination, getOverviewFromAI } from "../controllers/ai.controllers.js";

const router = express.Router();

router.post("/overview", AuthMiddleware, getOverviewFromAI)
router.post("/diagram", AuthMiddleware, getDiagramFromAI)
router.post("/chat", AuthMiddleware, chatWithAI)
router.post("/node-explaination", AuthMiddleware, getNodeExplaination)

export default router