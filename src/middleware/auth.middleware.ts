import type { Request, Response } from "express";
import type { Role } from "../utils/user_types";

const auth = (...roles: Role[]) => {
    return async (req: Request, res:Response) => {
        try {
            
        } catch (error) {
            
        }
    }
}