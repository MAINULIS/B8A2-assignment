import { pool } from "../../config/db";
import type { I_interface } from "./user.interface";


const register_user_into_db = async (payload: I_interface) => {
    const { name, email, password, role } = payload;

    const result = await pool.query(`
        INSERT INTO users(name, email, password, role) VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `, [name, email, password, role]
    );
// email duplication 

    delete result.rows[0].password;
    return result;
}

export const auth_service = {
    register_user_into_db
}