import authRoutes from '../modules/auth/auth.routes.js';
import { Router } from 'express';

const router = Router();

router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'Roamio API is running',
    });
});

router.use('/auth', authRoutes);

export default router;