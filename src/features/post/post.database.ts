import db from "../../database/database.js"

import {Post,CreatePostInput} from "../../types/post.types.js"

export const createPost = (post: CreatePostInput): Promise<Post> =>
new Promise((resolve, reject) => {
    db.run(
    `
    INSERT INTO posts (title, content, category,user_id, parent_thread)
    VALUES (?, ?, ?, ?, ?)`,
    [post.title, post.content, post.user_id, post.parent_thread],
        function (err) {
            if (err) return reject(err);
            resolve({
                id: this.lastID,
                title: post.title,
                content: post.content, 
                categoery: post.categoery,
                user_id: post.user_id,
                created_at: new Date(),
                parent_thread: post.parent_thread,
                likes: 0
            } as Post);
        }
    );
});

// write and export a function to Get a post via id
export const getPostById = (id: number): Promise<Post | undefined> =>
new Promise((resolve, reject) => {
    db.get(
    `
    SELECT id, title, content, category,user_id, created_at, parent_thread, likes
    FROM posts
    WHERE id= ?
    `,
    [id],
    (err, row) => {
        if (err) return reject(err);
        resolve(row as Post | undefined);
    }
    );
});

// write and export a function to delete a post (takes post id as parameter)
export const deletePost = (id: number): Promise<void> =>
new Promise((resolve, reject) => {
    db.run(
    `
    DELETE FROM posts
    WHERE id= ?
    `,
    [id],
    (err) => {
        if (err) return reject(err);
        resolve();
    }
    );
});

// write and export a function to update a post
export const updatePost = (post: Post): Promise<Post> =>
new Promise((resolve, reject) => {
    db.run(
        `
        UPDATE posts
        SET title= ?, content= ?, user_id= ?, parent_thread= ?
        WHERE id= ?
        `,
        [post.title, post.content, post.user_id, post.parent_thread, post.id],
        function (err) {
            if (err) return reject(err);
            resolve(post);
        }
    );
});