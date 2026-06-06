import db from "../../database/database.js"
import {Post} from "../../types/post.types.js"


// Get posts by user
// Get favorites
// Get history

export const getPostByUser = (username: string): Promise<Post[]> => {
    return new Promise((resolve, reject) => {
      db.all(
        `
        SELECT * FROM posts
        WHERE username = ?
        `,
        [username],
        (err, rows) => {
          if (err) {
            reject(err);
            return;
          }
  
          resolve(rows as Post[]);
        }
      );
    });
  };

export const getFavorites = () => {

}

export const getHistory = () => {

}