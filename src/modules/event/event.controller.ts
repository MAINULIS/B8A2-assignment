import type { Request, Response } from "express";
import { event_service } from "./event.service";
import send_response from "../../utils/send_response";


const create_event = async (req: Request, res: Response) => {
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
};

//* Get all events
const get_all_events = async (req: Request, res: Response) => {
    try {
        const result = await event_service.get_all_events();

        if (result.rowCount === 0) {
            res.status(200).json({
                data: result
            })
        }

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Events retrieved successfully",
            data: result.rows
        })

    } catch (error: any) {
        send_response(res, {
            status_code: 500,
            success: false,
            message: error?.message,
            data: error
        })
    }
}

//* get event by id
const get_single_event = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;

        const result = await event_service.get_event_by_id(id as string);

        if(result.rowCount === 0) {
            res.status(404).json({
                success: false,
                message: "event not found"
            })
        }

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event retrieved successfully",
            data: result.rows
        })
        
    } catch (error: any) {
        send_response(res, {
            status_code: 500,
            success: false,
            message: error?.message,
            data: error
        })
    }
}

// update event

const update_event = async(req:Request, res:Response) => {
    try {
        const {id} = req.params;
        const user_id = req.body.organizer_id;

        if(! user_id){
            return res.status(401).json({
                success: false,
                message: "organizer_id is required"
            });
        }

        const result = await event_service.update_event_by_id(req.body, id as string);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event updated successfully",
            data: result.rows
        })

    } catch (error: any) {
        send_response(res, {
            status_code: 500,
            success: false,
            message: error?.message,
            data: error
        })
    }
}


export const event_controller = {
    create_event,
    get_all_events,
    get_single_event,
    update_event,
};