import { Router } from 'express';
import { requireAuth } from '../../middlewares/requireAuth.js';
import * as tripsController from './trips.controller.js';

const router = Router();

// Every trip route requires a logged-in user.
router.use(requireAuth);

// TRIP-01 - Create a trip
router.post('/', tripsController.createTrip);

export default router;
