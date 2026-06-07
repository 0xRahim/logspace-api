import { Router } from "express";
import {
  getUserPostsController,
  getUserFavoritesController,
} from "./user.controller.js";

const router = Router();

router.get("/:username/posts", getUserPostsController);
router.get("/:username/favorites", getUserFavoritesController);

export default router;