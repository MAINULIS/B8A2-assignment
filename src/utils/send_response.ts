import type { Response } from 'express';

type T_Response <T> = {
    status_code: number;
    success: boolean;
    message: string;
    data?: T;
    error?: any

};

const send_response = <T>( res: Response, data: T_Response <T>) => {
    res.status(data.status_code).json({
            success: data.success,
            message: data.message,
            data: data.data,
            error: data.error,
        });
}


export default send_response;
