import type { NextFunction, Request, Response } from "express";
import type { Role } from "../utils/user_types";
import jwt, { type JwtPayload } from 'jsonwebtoken';
import config from "../config/env";
import { app_error } from "../utils/app_error";

const auth = (...roles: Role[]) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            //verify token
            const token = req.headers.authorization;
            
            if (!token) {
                throw new app_error("missing/invalid token", 401);
            }

            const access_token = token.startsWith("Bearer ") ? token.split(" ")[1] : token;

            if (!access_token) {
                throw new app_error("missing/invalid token", 401);
            }

            let decoded: JwtPayload;
            try {
                decoded = jwt.verify(access_token, config.jwt_token) as JwtPayload;
            } catch (err: any) {
                throw new app_error("missing/invalid token", 401);
            }


            if (roles.length > 0 && !roles.includes(decoded.role)) {
                throw new app_error("caller is not an organizer", 403)
            }

            req.user = decoded;
            next();
        } catch (error) {
            next(error);
        }
    }
}

export default auth;