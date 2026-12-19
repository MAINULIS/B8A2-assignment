import type { Request, Response } from "express";
import { event_service } from "./event.service";


const create_event = async(req:Request, res:Response) => {
try {

    const result = await event_service
    .create_event_into_db(req.body);


    res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        })
    
} catch (error: any) {
    // console.error(error);
    const status = error.message === "User not found" ? 404 : error.message.includes("organizer") ? 403 : 500;

    res.status(status).json({
            success: false,
            message: error?.message,
        });
}
}

export const  event_controller = {
    create_event,
};