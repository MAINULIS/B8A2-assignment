import { pool } from "../../config/db";
import { app_error } from "../../utils/app_error";
import type { E_interface } from "./event.interface";

//* events creation
const create_event_into_db = async (payload: E_interface) => {

    const {
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id } = payload;

    // 
    if (!organizer_id) {
        throw new app_error("organizer_id is required");
    }
    // missing/invalid token · 403 caller is not an organizer

    const user_result = await pool.query(`
        SELECT id, role FROM users WHERE id=$1
    `, [organizer_id],)

    // console.log(user.rows[0]);
    const user = user_result.rows[0];

    if (user.role !== "organizer") {
        throw new app_error("Become a Organizer to create an event.")
    }
    const seats_available = available_seats ?? total_seats;

    const result = await pool.query(`
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
    `, [title, description, category, date, location, total_seats, seats_available, price ?? 0, organizer_id],);

    return result;
};

//* get all events
const get_all_events = async () => {
    const result = await pool.query(`
        SELECT * FROM events ORDER BY created_at DESC
     `)

    return result;
}

//* get single event by id

const get_event_by_id = async (id: string) => {
    const result = await pool.query(`
        SELECT 
        events.id, 
        events.title, 
        events.description, 
        events.category, 
        events.date, 
        events.location, 
        events.total_seats, 
        events.available_seats, 
        events.price, 
        events.organizer_id, 
        json_build_object('id', users.id, 'name', users.name, 'email', users.email) AS organizer, 
        events.created_at, 
        events.updated_at 
        FROM events JOIN users ON users.id = events.organizer_id WHERE events.id = $1
        `, [id]);

    return result;
};

//* update event by id
const update_event_by_id = async (payload: Partial<E_interface>, id: string, requester_id: number) => {

    const { title, description, category, date, location, total_seats, price, } = payload;

    // at least one field is required
    const has_filed = [title, description, category, date, location, total_seats, price].some((value) => value !== undefined && value !== null);

    if (!has_filed) {
        throw new app_error("Provide at least one field", 400);
    }

    if (total_seats != null && (!Number.isInteger(total_seats) || total_seats <= 0)) {
        throw new app_error("total_seats must be a positive integer")
    }

    if (price != null && Number(price) < 0) {
        throw new app_error("price cannot be negative")
    }

    // find the event
    const event_result = await pool.query(`
        SELECT * FROM events WHERE id = $1
        `, [id]);

    if (event_result.rows.length === 0) {
        throw new app_error("event not found");
    }

    const event = event_result.rows[0];
    if (Number(event.organizer_id) !== Number(requester_id)) {
        throw new app_error("not the owner")
    }

    // available seat consistent
    let new_available_seats = event.available_seats;
    if (total_seats != null) {
        const booked_seats = event.total_seats - event.available_seats
        new_available_seats = total_seats - booked_seats;
        if (new_available_seats < 0) {
            throw new app_error("below tickets sold")
        }
    }

    const result = await pool.query(`
        UPDATE events SET
        title = COALESCE($1 , title),
        description = COALESCE($2 , description),
        category = COALESCE($3 , category),
        date = COALESCE($4 , date),
        location = COALESCE($5 , location),
        total_seats = COALESCE($6 , total_seats),
        available_seats = $7,
        price = COALESCE($8 , price),
        updated_at = NOW()
        WHERE id=$9  RETURNING *
        `, [title ?? null, description ?? null, category ?? null, date ?? null, location ?? null, total_seats ?? null, new_available_seats, price ?? null, id],);

    return result
};

//* Delete an event by id
const delete_event_by_id = async (id: string, requester_id: number) => {

    const event_result = await pool.query(`
        SELECT id, organizer_id FROM events WHERE id = $1
        `, [id])

    if(event_result.rows.length === 0) {
        throw new app_error("event not found", 404);
    }
    const event = event_result.rows[0];

    if (Number(event.organizer_id) !== Number(requester_id)) {
        throw new app_error("not the owner", 403)
    }


    const result = await pool.query(`
        DELETE FROM events WHERE id = $1 RETURNING *
        `, [id])

    return result;
}



export const event_service = {
    create_event_into_db,
    get_all_events,
    get_event_by_id,
    update_event_by_id,
    delete_event_by_id
}