import express, { Application } from 'express';
import cors from 'cors';
import router from './routes';
import { errorHandler, notFoundHandler } from './middleware/error.middleware';

const app: Application = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', router);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
