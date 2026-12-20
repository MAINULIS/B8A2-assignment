import bcrypt from "bcryptjs";
import { pool } from "../../config/db";
import type { I_interface } from "./user.interface";
import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../../config/env";
import { app_error } from "../../utils/app_error";


const register_user_into_db = async (payload: I_interface) => {
    const { name, email, password, role } = payload;

    // validation cheek
    if(!name || !email || !password){
        throw new app_error("validation failure",400 )
    }

    // email already registered
    const already_email = await pool.query(`
        SELECT id FROM users WHERE email = $1
    `, [email])
    if(already_email.rows.length > 0){
        throw new app_error("email already registered", 409);
    }

    // password hashing
    const hash_password = await bcrypt.hash(password, 12);

    const result = await pool.query(`
        INSERT INTO users(name, email, password, role) VALUES($1, $2, $3, COALESCE($4, 'attendee')) RETURNING *
        `, [name, email, hash_password, role]
    );
    delete result.rows[0].password;
    return result;
};

const login_user_into_app = async (payload: { email: string, password: string }) => {
    const { email, password } = payload;

    const user = await pool.query(`
        SELECT * FROM users WHERE email=$1
        `, [email]
    );

    if (user.rowCount === 0) {
        throw new app_error(" invalid email or password", 401);
    }

    // compare password
    const match_password = await bcrypt.compare(password, user.rows[0].password);

    if (!match_password) {
        throw new Error("invalid email or password!")
    }

    const jwt_payload = {
        id : user.rows[0].id,
        name : user.rows[0].name,
        email : user.rows[0].email,
        password : user.rows[0].password,
    }

// Access Token
const access_token = jwt.sign(jwt_payload, config.jwt_token, {expiresIn: `${"7d"}`});

delete user.rows[0].password;
delete user.rows[0].created_at;
delete user.rows[0].updated_at;

return {"token": access_token, "user": user.rows[0]};
};

export const auth_service = {
    register_user_into_db,
    login_user_into_app,
}