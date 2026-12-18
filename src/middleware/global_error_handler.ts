import type { Request, Response } from "express";

const global_error_handler = (err: any, req: Request, res: Response) => {
    res.status(500).json({
        success: false,
        message: err.message || "Internal Server Error"
    });
};

export default global_error_handler;
