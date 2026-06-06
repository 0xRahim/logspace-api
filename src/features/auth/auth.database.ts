import db from "../../database/database.js"
import {User,CreateUserInput} from "../../types/user.types.js"

export const findUserByEmail = (
    username: string
  ): Promise<User | undefined> =>
    new Promise((resolve, reject) => {
      db.get(
        `
        SELECT id, username, password, profile_url, created_at
        FROM users
        WHERE username= ?
        `,
        [username],
        (err, row) => {
          if (err) return reject(err);
          resolve(row as User | undefined);
        }
      );
    });

    export const createUser = (user: CreateUserInput): Promise<User> =>
    new Promise((resolve, reject) => {
        db.run(
        `
        INSERT INTO users (username, password, profile_url)
        VALUES (?, ?, ?)
        `,
        [user.username, user.password, user.profile_url],
        function (err) {
            if (err) return reject(err);
            resolve({
                id: this.lastID,
                username: user.username,
                password: user.password,
                profile_url: user.profile_url,
                created_at: new Date()
            } as User);
        }
        );
    });

    export const findUserById = (id: number): Promise<User | undefined> =>
        new Promise((resolve, reject) => {
        db.get(
        `
        SELECT id, username, password, profile_url, created_at
        FROM users
        WHERE id= ?
        `,
        [id],
        (err, row) => {
            if (err) return reject(err);
            resolve(row as User | undefined);
          }
        );
      });

      