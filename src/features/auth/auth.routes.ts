import express from "express";

import {
    register,
    login,
    profile
} from "./auth.controller.js";

import verifyToken from "../../middleware/middlware.auth.js"

const router = express.Router();

router.post("/register", register);

router.post("/login", login);

router.get("/profile", verifyToken, profile);

export default router;