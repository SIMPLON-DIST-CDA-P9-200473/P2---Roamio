import jwt from 'jsonwebtoken';
import { unauthorized } from '../utils/AppError.js';

export function authenticate(req, res, next) {
    const token = req.cookies?.token;

    if (!token || !process.env.JWT_SECRET) {
        return next(unauthorized());
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256'],
        });

        if (
            typeof payload.user_id !== 'string' ||
            typeof payload.user_role !== 'string'
        ) {
            return next(unauthorized());
        }

        req.user = {
            user_id: payload.user_id,
            user_role: payload.user_role,
        };

        return next();
    } catch {
        return next(unauthorized());
    }
}