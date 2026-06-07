import db from "../../database/database.js"
import { Post } from "../../types/post.types.js"


// Get posts by user
// Get favorites
// Get history

function getUserId(username: string): Promise<number> {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT id FROM users WHERE username = ?",
      [username],
      (err: Error | null, row: { id: number } | undefined) => {
        if (err) {
          reject(err);
          return;
        }

        if (!row) {
          reject(new Error("User not found"));
          return;
        }

        resolve(row.id);
      }
    );
  });
}


export const getPostByUser = (username: string): Promise<Post[]> => {
  return new Promise((resolve, reject) => {
    getUserId(username)
      .then((user_id: number) => {
        db.all(
          `
          SELECT * FROM posts
          WHERE user_id = ?
          `,
          [user_id],
          (err, rows) => {
            if (err) {
              reject(err);
              return;
            }

            resolve(rows as Post[]);
          }
        );
      })
      .catch(reject);
  });
};

export const getFavorites = (username: string): Promise<Post[]> => {
  return new Promise((resolve, reject) => {
    getUserId(username)
      .then((user_id) => {
        db.all(
          `
          SELECT p.*
          FROM favorites f
          JOIN posts p ON p.id = f.post_id
          WHERE f.user_id = ?
          `,
          [user_id],
          (err, rows) => {
            if (err) {
              reject(err);
              return;
            }

            resolve(rows as Post[]);
          }
        );
      })
      .catch(reject);
  });
};


/*
export const getHistory = () => {

}
*/