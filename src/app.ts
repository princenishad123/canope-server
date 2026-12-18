import dotenv from 'dotenv';
dotenv.config();

import express, { Request, Response } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import errorHandler from './middleware/error.middleware';
import authRouter from './module/auth/auth.routes';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import './config/redis';
import orderRouter from './module/order/order.routes';
import { startHealthCron } from './lib/healthCron';
mongoose
  .connect(process.env.MONGODB_URI as string)
  .then(() => {
    console.log('database connected.');
  })
  .catch((error) => {
    console.log('failed to connect database');
  });

const PORT = process.env.PORT || 8080;
const app = express();

app.use(
  cors({
    origin: ['https://canope-client.vercel.app'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(cookieParser());
app.use(morgan('dev'));

// server health check route
app.use('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 200,
    message: 'Server is running...',
    host: 'localhost',
    port: PORT,
  });
});

// add all routes here.
app.use('/auth', authRouter);
app.use('/order', orderRouter);
app.use((req: Request, res: Response) => {
  res.status(404).json({
    status: 404,
    message: 'Route not found.',
    success: false,
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  startHealthCron();
  console.log(`Server running on http://localhost:${PORT}`);
});
