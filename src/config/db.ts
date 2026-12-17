import { Pool } from "pg";
import config from "./env";

export const pool = new Pool({
    connectionString: config.db_url
});

export const init_db = async () => {
    try {
        await pool.query(`
            `)
        console.log("Database connected successfully!");
    } catch (error) {
        console.log(error);
    }
}