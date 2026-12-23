import dotenv from 'dotenv';
import express from 'express';
import cookieParser from 'cookie-parser';
import { initDB } from './config/db.config.js';
import { httpLogger } from './middlewares/httpLogger.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { logger } from './config/logger.config.js';
import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.route.js';
import notesRouter from './routes/notes.route.js';
import cors from 'cors';

dotenv.config();

const app = express();

app.use(cors({
    origin: process.env.CORS_ORIGIN,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
}));

app.use(httpLogger);
app.use(cookieParser());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Pearl Pad API is running' })
});

//All app routes will be initiated over here
app.use('/api/v1/users', userRouter);
app.use('/api/v1/auth', authRouter);
app.use('/api/v1/notes', notesRouter);

app.use((req, res, next) => {
    const safePath = req.originalUrl.split('?')[0];
    const err = new Error (`Route${safePath} not found`);
    err.statusCode = 404;
    next(err);
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await initDB();
        app.listen(PORT, (err) => {
            if (err) {
                logger.error({ err }, `Failed to bind server on port ${PORT}`);
                process.exit(1);
            }
            logger.info(`Server Running on port ${PORT}`);
        });
    } catch (error) {
        logger.error({err: error}, 'Failed to start the server due to database initialization error');
        process.exit(1);
    }
};

startServer();