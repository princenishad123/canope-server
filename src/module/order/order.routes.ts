import { Router } from 'express';
import { createOrder, verifyPayment } from './order.controller';
import { isAuthenticated } from '../../middleware/auth.middleware';

const orderRouter = Router();
orderRouter.post('/create', isAuthenticated, createOrder);
orderRouter.post('/verify', verifyPayment);
export default orderRouter;
