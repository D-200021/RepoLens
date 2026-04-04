import express from "express";
import { fetchFileContent, fetchReadme, fetchTree } from "../controllers/git.controller.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/fetchtree", AuthMiddleware, fetchTree);
router.post("/fetchreadme", AuthMiddleware, fetchReadme);
router.post("/fetchfilecontent", AuthMiddleware, fetchFileContent)

export default router;