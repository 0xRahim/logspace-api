import { Request, Response } from "express";
import {
  getPostByUser,
  getFavorites,
} from "./user.database.js";

// GET /users/:username/posts
export const getUserPostsController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { username } = req.params;
    if (typeof username !== "string") {
        res.status(400).json({ message: "Invalid username" });
        return;
      }
    const posts = await getPostByUser(username);

    res.status(200).json(posts);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch user posts",
    });
  }
};

// GET /users/:username/favorites
export const getUserFavoritesController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { username } = req.params;
    if (typeof username !== "string") {
        res.status(400).json({ message: "Invalid username" });
        return;
      }
    const favorites = await getFavorites(username);

    res.status(200).json(favorites);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch user favorites",
    });
  }
};