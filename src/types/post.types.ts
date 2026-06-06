
import { ParamsDictionary } from "express-serve-static-core";

export type Post = {
    id:number,
    title:string,
    content:string,
    categoery:string,
    user_id:number,
    created_at:Date,
    parent_thread:string,
    likes:number
}

export type CreatePostInput = Omit<Post, "id" | "createdAt">;


export interface PostParams {
    id: string;
}

export interface PostParams extends ParamsDictionary {
    id: string;
}