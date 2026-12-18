import { Router} from 'express';
import { register , login } from './auth.controller.js';
import rateLimit from 'express-rate-limit';

const router = Router();

const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 heure
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            error: {
                code: 'TOO_MANY_REQUESTS',
                message: 'Trop de tentatives d’inscription. Réessaie dans une heure.',
            },
        });
    },
});

const loginLimiter = rateLimit({
    skipSuccessfulRequests: true,
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 5,                 // 5 requêtes par fenêtre
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        res.status(429).json({
            error: {
                code: 'TOO_MANY_REQUESTS',
                message: 'Trop de tentatives. Réessaie dans 15 minutes.',
            },
        });
    },
});

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter , login);

export default router;