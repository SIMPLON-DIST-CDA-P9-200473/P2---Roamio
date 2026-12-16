import { Router } from 'express';
import tripsRoutes from '../modules/trips/trips.routes.js';

const router = Router();

router.get('/health', (req, res) => {
    res.status(200).json({
        status: 'ok',
        message: 'Roamio API is running',
    });
});

router.use('/trips', tripsRoutes);

export default router;