import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { I_interface } from "./user.interface";


const register_user_into_db = async (payload: I_interface) => {
    const { name, email, password, role } = payload;

    // password hashing
    const hash_password = await bcrypt.hash(password, 12);
    console.log(hash_password);

    const result = await pool.query(`
        INSERT INTO users(name, email, password, role) VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `, [name, email, hash_password, role]
    );
    delete result.rows[0].password;
    return result;
}

export const auth_service = {
    register_user_into_db
}