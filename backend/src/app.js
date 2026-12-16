import express from 'express';
import apiRoutes from './routes/index.js';
import { devAuth } from './middlewares/devAuth.js';
import { errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(express.json());

// TEMPORARY: fake authentication until the AUTH module is merged.
if (process.env.NODE_ENV !== 'production') {
    app.use(devAuth);
}

app.use('/api', apiRoutes);

// Must stay LAST: catches every error thrown by the routes.
app.use(errorHandler);

export default app;
