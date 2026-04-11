import express from "express";
import { signUp, signIn, softDelete, validateUserByJWT } from "../controllers/auth.controllers.js";
import AuthMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signUp);

router.post("/login", signIn);

router.post("/soft-delete", AuthMiddleware, softDelete);

router.get("/validate-user-by-jwt", validateUserByJWT);

export default router;

