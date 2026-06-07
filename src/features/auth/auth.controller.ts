import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { User, CreateUserInput, AuthRequest } from "../../types/user.types.js"
import { findUserByEmail, createUser, findUserById } from "./auth.database.js"
import { JWT_SECRET, JWT_EXPIRES } from "../../config/db.config.js"
import { Request, Response } from "express"

// Regitser a new user
export const register = async (req: Request, res: Response) => {
    try {
        const user: CreateUserInput = req.body;
        if (!user.username || !user.password || !user.profile_url) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const existingUser = await findUserByEmail(user.username);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(user.password, 10);
        const created_user: User = await createUser({
            ...user,
            password: hashedPassword
        });
        const token = jwt.sign({ id: created_user.id, username: created_user.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES });
        res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
            user: {
                id: created_user.id,
                name: created_user.username,
                pfp_path: created_user.profile_url
            }
        });
    }

    catch (err: any) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};



// LOGIN
export const login = async (req: Request, res: Response) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }
        const user = await findUserByEmail(username);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }
        const safeUser: User = user;



        const isMatch = await bcrypt.compare(
            password,
            safeUser.password
        );

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid credentials"
            });
        }

        const token = jwt.sign(
            {
                id: user.id,
                username: user.username
            },
            JWT_SECRET,
            {
                expiresIn: JWT_EXPIRES
            }
        );

        res.status(200).json({
            success: true,
            message: "Login successful",
            token
        });

    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};

// PROFILE
export const profile = async (req: Request, res: Response) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Unauthorized",
        });
    }
    try {
        const user = await findUserById(req.user.id);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        const safeUser: User = user;

        res.status(200).json({
            success: true,
            data: safeUser
        });

    } catch (err: any) {
        res.status(500).json({
            success: false,
            message: err.message
        });
    }
};
