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

// get booking of user
const get_bookings = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const result = await booking_service.get_user_bookings_from_db(req.user!.id);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Bookings retrieved successfully",
            data: result.rows,
        });


    } catch (error) {
        next(error);
    }
};

// cancel bookings
const cancel_booking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id } = req.params;

        const result = await booking_service.cancel_booking_by_id(id as string, req.user!.id);

        send_response(res, {
            status_code: 200,
            success: true,
            message: "Booking cancelled successfully",
            data: result.rows[0],
        });


    } catch (error) {
        next(error);
    }

}

export const booking_controller = {
    booking_event,
    get_bookings,
    cancel_booking,
}