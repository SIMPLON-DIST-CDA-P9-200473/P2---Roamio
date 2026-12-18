import express from 'express';
import apiRoutes from './routes/index.js';
import { devAuth } from './middlewares/devAuth.js';
import { errorHandler } from './middlewares/errorHandler.js';
import cookieParser from 'cookie-parser';

const app = express();

app.use(express.json());
app.use(cookieParser());

// TEMPORARY: fake authentication until the AUTH module is merged.
// Explicit opt-in: off unless ENABLE_DEV_AUTH=true, so a deployment is safe by default.
if (process.env.ENABLE_DEV_AUTH === 'true') {
    app.use(devAuth);
}

app.use('/api', apiRoutes);

// Must stay LAST: catches every error thrown by the routes.
app.use(errorHandler);

export default app;
