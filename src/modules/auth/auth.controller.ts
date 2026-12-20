import type { NextFunction, Request, Response } from "express";
import { auth_service } from "./auth.service";
import send_response from "../../utils/send_response";

const register_user = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const result = await auth_service.register_user_into_db(req.body);
        send_response(res, {
            status_code: 201,
            success: true,
            message: "User registered successfully",
            data: result.rows[0]
        })
        
    } catch (error) {
        next(error)
    }
};

const user_login = async (req: Request, res:Response, next: NextFunction) => {
    try {
        const result = await auth_service.login_user_into_app(req.body);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Login successful",
            data: result
        })

    } catch (error) {
        next(error)
    }
}

export const authController = {
    register_user,
    user_login,
}