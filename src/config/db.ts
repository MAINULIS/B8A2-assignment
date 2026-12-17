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

        console.log("Database connected successfully!");

    } catch (error) {
        console.log(error);
    }
};