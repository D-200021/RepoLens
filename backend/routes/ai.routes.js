import express from "express";
import AuthMiddleware from "../middleware/auth.middleware.js";
import { getDiagramFromAI, getOverviewFromAI } from "../controllers/ai.controllers.js";

const router = express.Router();

router.post("/overview", AuthMiddleware, getOverviewFromAI)
router.post("/diagram", AuthMiddleware, getDiagramFromAI)

export default router