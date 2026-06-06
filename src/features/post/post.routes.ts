import express from "express";
import { getPostController, createPostController, updatePostController, deletePostController } from "./post.controller.js";
import { Post, PostParams, CreatePostInput } from "../../types/post.types.js"


import verifyToken from "../../middleware/middlware.auth.js"

// Routes for managing posts
const router = express.Router();
router.get("/:id", getPostController);
router.post("/new", verifyToken, createPostController);
router.put("/:id", verifyToken, updatePostController);
router.delete<PostParams>("/:id", verifyToken, deletePostController);



export default router;
