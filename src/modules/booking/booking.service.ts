import { pool } from '../../config/db';
import { app_error } from "../../utils/app_error";
import type { booking_interface } from "./booking.interface";


const book_event_into_db = async (payload: booking_interface, attendee_id: number) => {
    const {
        event_id,
        tickets_booked
    } = payload;

    // validation check
    if (!Number.isInteger(event_id) || event_id <= 0) {
        throw new app_error("event_id must be a positive number", 400);
    }

    if (!Number.isInteger(tickets_booked) || tickets_booked <= 0) {
        throw new app_error("tickets_booked must be a positive number", 400);
    }

    const event_result = await pool.query(`
        SELECT id, available_seats, organizer_id FROM events WHERE id = $1
    `, [event_id])

    if (event_result.rows.length === 0) {
        throw new app_error("event not found", 404);
    }

    const event = event_result.rows[0];
    if (Number(event.organizer_id) === Number(attendee_id)) {
        throw new app_error("organizer booking own event", 403);
    }

    // seat calculation
    const seat_result = await pool.query(`
        UPDATE events SET 
        available_seats = available_seats - $1, updated_at = NOW() WHERE id = $2 AND available_seats >= $1 RETURNING price
    `, [tickets_booked, event_id]);

    if (seat_result.rows.length === 0) {
        if (event.available_seats === 0) {
            throw new app_error("Sold Out", 400)
        }
        throw new app_error("insufficient seats ", 400);
    }
    // price calculation

    const price = seat_result.rows[0].price;
    const total_price = Math.round(Number(price) * 100) * tickets_booked / 100;


    const result = await pool.query(`
        INSERT INTO bookings(
        event_id,
        attendee_id,
        tickets_booked,
        total_price, 
        status
        ) VALUES ($1, $2, $3, $4, 'confirmed') RETURNING *
    `, [event_id, attendee_id, tickets_booked, total_price])

    return result;

}
//* get user bookings
const get_user_bookings_from_db = async (attendee_id: number) => {

    const result = await pool.query(`
        SELECT 
        json_build_object(
        'id', events.id,
        'title', events.title,
        'category', events.category,
        'date', events.date,
        'location', events.location
        ) AS event,
        bookings.tickets_booked,
        bookings.total_price,
        bookings.status,
        bookings.created_at
        FROM bookings JOIN events ON events.id = bookings.event_id WHERE bookings.attendee_id = $1
        ORDER BY bookings.created_at DESC
    `, [attendee_id])

    return result;

};

// * Cancel booking by id
const cancel_booking_by_id = async(booking_id: string, user_id: number) => {
    const booking_result = await pool.query(`
        SELECT id, attendee_id, status FROM bookings WHERE id = $1
    `, [booking_id]);

    // validation check
    if(booking_result.rows.length === 0){
        throw new app_error("booking not found", 404);
    }

    const booking = booking_result.rows[0];
    // only the user can cancel
    if(Number(booking.attendee_id) !== Number(user_id)){
        throw new app_error("booking belongs to another user", 403)
    }

    // already canceled
    if(booking.status === "cancelled"){
        throw new app_error(" already cancelled", 409)
    }

    const result = await pool.query(`
        WITH cancelled AS (
        UPDATE bookings SET
        status = 'cancelled', updated_at = NOW()
        WHERE id = $1 AND attendee_id = $2 AND status = 'confirmed'
        RETURNING *
        ),
        restored AS (
        UPDATE events SET
        available_seats = available_seats + cancelled.tickets_booked,
        updated_at = NOW()
        FROM cancelled
        WHERE events.id = cancelled.event_id
        RETURNING events.id
        )
        SELECT * FROM cancelled
    `, [booking_id, user_id]);

    return result;
}

export const booking_service = {
    book_event_into_db,
    get_user_bookings_from_db,
    cancel_booking_by_id
}