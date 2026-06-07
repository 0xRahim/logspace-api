import db from "../../database/database.js"

import { Post, CreatePostInput } from "../../types/post.types.js"

export const createPost = (post: CreatePostInput): Promise<Post> =>
    new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run("BEGIN TRANSACTION");
            db.run(
                `
                INSERT INTO posts (title, content, category, user_id, parent_thread)
                VALUES (?, ?, ?, ?, ?)`,
                [post.title, post.content, post.category, post.user_id, post.parent_thread],
                async function (err) {
                    if (err) {
                        db.run("ROLLBACK");
                        return reject(err);
                    }
                    const postId = this.lastID;

                    if (post.tags && post.tags.length > 0) {
                        try {
                            for (const tagName of post.tags) {
                                await new Promise<void>((res, rej) => {
                                    db.run("INSERT OR IGNORE INTO tags (name) VALUES (?)", [tagName], (err) => {
                                        if (err) rej(err); else res();
                                    });
                                });

                                await new Promise<void>((res, rej) => {
                                    db.run(
                                        "INSERT INTO post_tags (post_id, tag_id) SELECT ?, id FROM tags WHERE name = ?",
                                        [postId, tagName],
                                        (err) => {
                                            if (err) rej(err); else res();
                                        }
                                    );
                                });
                            }
                        } catch (tagErr) {
                            db.run("ROLLBACK");
                            return reject(tagErr);
                        }
                    }

                    db.run("COMMIT", (err) => {
                        if (err) return reject(err);
                        resolve({
                            id: postId,
                            title: post.title,
                            content: post.content,
                            category: post.category,
                            user_id: post.user_id,
                            created_at: new Date(),
                            parent_thread: post.parent_thread,
                            likes: 0,
                            tags: post.tags
                        } as Post);
                    });
                }
            );
        });
    });

// write and export a function to Get a post via id
export const getPostById = (id: number): Promise<Post | undefined> =>
    new Promise((resolve, reject) => {
        db.get(
            `
    SELECT id, title, content, category, user_id, created_at, parent_thread, likes
    FROM posts
    WHERE id= ?
    `,
            [id],
            (err, row) => {
                if (err) return reject(err);
                if (!row) return resolve(undefined);

                const post = row as Post;
                db.all(
                    `
                    SELECT t.name
                    FROM tags t
                    JOIN post_tags pt ON pt.tag_id = t.id
                    WHERE pt.post_id = ?
                    `,
                    [id],
                    (err, tagRows) => {
                        if (err) return reject(err);
                        post.tags = (tagRows as { name: string }[]).map(r => r.name);
                        resolve(post);
                    }
                );
            }
        );
    });

// write and export a function to delete a post (takes post id as parameter)
export const deletePost = (id: number): Promise<void> =>
    new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run("DELETE FROM post_tags WHERE post_id = ?", [id]);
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
    });

// write and export a function to update a post
export const updatePost = (post: Post): Promise<Post> =>
    new Promise((resolve, reject) => {
        db.serialize(() => {
            db.run("BEGIN TRANSACTION");
            db.run(
                `
                UPDATE posts
                SET title= ?, content= ?, category = ?, user_id= ?, parent_thread= ?
                WHERE id= ?
                `,
                [post.title, post.content, post.category, post.user_id, post.parent_thread, post.id],
                async function (err) {
                    if (err) {
                        db.run("ROLLBACK");
                        return reject(err);
                    }

                    if (post.tags) {
                        try {
                            await new Promise<void>((res, rej) => {
                                db.run("DELETE FROM post_tags WHERE post_id = ?", [post.id], (err) => {
                                    if (err) rej(err); else res();
                                });
                            });

                            for (const tagName of post.tags) {
                                await new Promise<void>((res, rej) => {
                                    db.run("INSERT OR IGNORE INTO tags (name) VALUES (?)", [tagName], (err) => {
                                        if (err) rej(err); else res();
                                    });
                                });

                                await new Promise<void>((res, rej) => {
                                    db.run(
                                        "INSERT INTO post_tags (post_id, tag_id) SELECT ?, id FROM tags WHERE name = ?",
                                        [post.id, tagName],
                                        (err) => {
                                            if (err) rej(err); else res();
                                        }
                                    );
                                });
                            }
                        } catch (tagErr) {
                            db.run("ROLLBACK");
                            return reject(tagErr);
                        }
                    }

                    db.run("COMMIT", (err) => {
                        if (err) return reject(err);
                        resolve(post);
                    });
                }
            );
        });
    });
