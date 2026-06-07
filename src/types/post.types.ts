
import { ParamsDictionary } from "express-serve-static-core";

export type Post = {
    id:number,
    title:string,
    content:string,
    category:string,
    user_id:number,
    created_at:Date,
    parent_thread:string | null,
    likes:number,
    tags?: string[]
}

export type CreatePostInput = Omit<Post, "id" | "created_at" | "likes">;


export interface PostParams extends ParamsDictionary {
    id: string;
}
