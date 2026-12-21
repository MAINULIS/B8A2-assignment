import type { NextFunction, Request, Response } from "express";
import { booking_service } from "./booking.service";
import send_response from "../../utils/send_response";

const booking_event = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await booking_service.book_event_into_db(req.body, req.user!.id);

        send_response(res, {
            status_code: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}

export const booking_controller = {
    booking_event,
}