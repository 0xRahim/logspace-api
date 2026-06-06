import "express";

declare global {
  namespace Express {
    interface Request {
      user?: JWT_USER;
    }
  }
}

export type User = {
    id:number,
    username:string,
    password:string,
    profile_url:string,
    created_at:Date
}

export type CreateUserInput = Omit<User, "id" | "createdAt">;

export type JWT_USER = {
    id:number,
    username:string
}

export interface AuthRequest extends Request {
    user: JWT_USER;
  }
