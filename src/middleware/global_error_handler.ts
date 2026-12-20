import type { NextFunction, Request, Response } from "express";
import send_response from "../utils/send_response";

const global_error_handler = (err: any, req: Request, res: Response, next: NextFunction) => {
    send_response(res, {
        status_code: err.status_code || 500,
        success: false,
        message: err.message || "something went wrong",
        data: null
    })
};

export default global_error_handler;
