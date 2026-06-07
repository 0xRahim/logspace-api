import { Post, PostParams, CreatePostInput } from "../../types/post.types.js"
import { getPostById, createPost, updatePost, deletePost } from "./post.database.js"
import { Request, Response } from "express"

// write controllers for post crud operations to be called by routes 

// Get a post
export const getPostController = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const post = await getPostById(parseInt(id as string));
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
    catch (err: any) {
        // return the error 
        res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });
    }
}

// Create a post
export const createPostController = async (req: Request, res: Response) => {
    try {
        const post_inputs: CreatePostInput = req.body;
        // Ensure user_id is taken from the authenticated user
        if (req.user) {
            post_inputs.user_id = req.user.id;
        }

        const post = await createPost(post_inputs);
        res.status(201).json({
            success: true,
            data: post
        });
    }
    catch (err: any) {
        res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });

    }
}

// Update a post
export const updatePostController = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const post_inputs: Post = req.body;
        post_inputs.id = parseInt(id as string);

        // Check if post exists and belongs to user
        const existingPost = await getPostById(post_inputs.id);
        if (!existingPost) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (req.user && existingPost.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to update this post"
            });
        }

        // Ensure user_id is maintained
        post_inputs.user_id = existingPost.user_id;

        const post = await updatePost(post_inputs);
        res.status(200).json({
            success: true,
            data: post
        });
    }
    catch (err: any) {
        res.status(500).json({
            success: false,
            message: err.message || "Internal server error"
        });

    }
}

// Delete a post

export const deletePostController = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const postId = parseInt(id as string);

        // Check if post exists and belongs to user
        const existingPost = await getPostById(postId);
        if (!existingPost) {
            return res.status(404).json({
                success: false,
                message: "Post not found"
            });
        }

        if (req.user && existingPost.user_id !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this post"
            });
        }

        await deletePost(postId);

        return res.status(200).json({
            success: true,
            message: "Post deleted successfully"
        });
    } catch (err: any) {
        return res.status(500).json({
            success: false,
            message: err.message || "Internal server error",
        });
    }
};
