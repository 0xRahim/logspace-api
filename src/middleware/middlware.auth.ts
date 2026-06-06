import jwt from "jsonwebtoken"
import { JWT_SECRET, JWT_EXPIRES } from "../config/db.config.js"
import { Request,Response , NextFunction } from "express"

const verifyToken = (req:Request, res:Response, next:NextFunction) => {
    const token = req.headers["authorization"];
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'missing auth token.. !Bitch'
        })
    }

    try {
        const bearer = token.split(" ");
        if (bearer.length != 2) {
            return res.status(401).json({
                success: false,
                message: "invalid token format"
            })
        }
        const decoded = jwt.verify(bearer[1], JWT_SECRET);

        (req as any).user = decoded;

        next();
    } catch (err) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
}

export default verifyToken;