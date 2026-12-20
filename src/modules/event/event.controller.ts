import type { NextFunction, Request, Response } from "express";
import { event_service } from "./event.service";
import send_response from "../../utils/send_response";


const create_event = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const result = await event_service.create_event_into_db(req.body, req.user!.id);

        res.status(201).json({
            success: true,
            message: "Event created successfully",
            data: result.rows[0]
        })

    } catch (error) {
        next(error)
    }
};

//* Get all events
const get_all_events = async (req: Request, res: Response, next: NextFunction) => {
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

    } catch (error) {
        next(error)
    }
}

//* get event by id
const get_single_event = async (req: Request, res: Response, next:NextFunction) => {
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
        
    } catch (error) {
        next(error)
    }
}

// update event

const update_event = async(req:Request, res:Response, next: NextFunction) => {
    try {
        const {id} = req.params;
        const {organizer_id, ...update_data} = req.body;


        const result = await event_service.update_event_by_id(update_data, id as string, organizer_id);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event updated successfully",
            data: result.rows[0]
        })

    } catch (error) {
        next(error)
    }
}

//* Delete event by id
const delete_event = async(req: Request, res:Response, next: NextFunction) => {
    try {
        const {id } = req.params;

        const {organizer_id} = req.body;

        const result = await event_service.delete_event_by_id(id as string, organizer_id);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Event deleted successfully",
            data: null
        })
        
    } catch (error) {
        next(error)
    }
}


export const event_controller = {
    create_event,
    get_all_events,
    get_single_event,
    update_event,
    delete_event
};