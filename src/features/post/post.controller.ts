import { Post, PostParams, CreatePostInput } from "../../types/post.types.js"
import { getPostById, createPost ,updatePost,deletePost} from "./post.database.js"
import { Request, Response } from "express"

// write controllers for post crud operations to be called by routes 

// Get a post
export const getPostController = (req: Request<PostParams>, res: Response) => {
    try {
        const { id } = req.params;
        const post = getPostById(parseInt(id));
        if (!post) {
            // return not found error message
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }
        res.status(200).json({
            success: true,
            data: post
        });
    }
    catch (err) {
        // return the error 
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });
    }
}

// Create a post
export const createPostController = (req: Request, res: Response) => {
    try {
        const post_inputs: CreatePostInput = req.body;
        const post = createPost(post_inputs);
        res.status(201).json({
            success: true,
            data: post
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }
}

// Update a post
export const updatePostController = (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const post_inputs: Post = req.body;
        const post = updatePost(post_inputs);
        res.status(200).json({
            success: true,
            data: post
        });
    }
    catch (err) {
        res.status(500).json({
            success: false,
            message: "Internal server error"
        });

    }
}

// Delete a post

export const deletePostController = (req: Request<PostParams>, res: Response) => {
  try {
    const { id } = req.params;
    const post = deletePost(parseInt(id));

    return res.status(200).json({
      success: true,
      data: post,
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


