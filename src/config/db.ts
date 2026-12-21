import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
    connectionString: config.db_url
});

export const init_db = async () => {
    try {
        // table for users
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users(
            id SERIAL PRIMARY KEY,
            name VARCHAR(225) NOT NULL, 
            email VARCHAR(225) NOT NULL UNIQUE,
            password VARCHAR(225) NOT NULL,
            role VARCHAR(225) NOT NULL DEFAULT 'attendee',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            );
        `);

        // table for events
        await pool.query(`
            CREATE TABLE IF NOT EXISTS events(
            id SERIAL PRIMARY KEY,
            title VARCHAR(225) NOT NULL,
            description TEXT NOT NULL,
            category VARCHAR(225) NOT NULL,
            date TIMESTAMP NOT NULL ,
            location TEXT,
            total_seats INTEGER NOT NULL CHECK(total_seats > 0),
            available_seats INTEGER CHECK (available_seats >= 0 AND available_seats <= total_seats),
            price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (price >= 0),
            organizer_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE ,
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            );
        `);

        // Table for bookings
        await pool.query(`
            CREATE TABLE IF NOT EXISTS bookings(
            id SERIAL PRIMARY KEY,
            event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE ,
            attendee_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE ,
            tickets_booked INT NOT NULL CHECK(tickets_booked > 0),
            total_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (total_price >= 0),
            status VARCHAR(150) NOT NULL DEFAULT 'confirmed',
            created_at TIMESTAMP DEFAULT NOW(),
            updated_at TIMESTAMP DEFAULT NOW()
            );
        `);


        console.log("Database connected successfully!");

    } catch (error) {
        console.log(error);
    }
};