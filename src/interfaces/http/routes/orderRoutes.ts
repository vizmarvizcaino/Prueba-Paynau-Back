import { Router } from 'express';
import { OrderController } from '../controllers/OrderController';
import { authMiddleware } from '../middlewares/auth';
import { validateCreateOrder } from '../../validators/orderValidator';
import { createOrderLimiter } from '../middlewares/rateLimiter';

export const createOrderRoutes = (orderController: OrderController) => {
  const router = Router();
  
  router.use(authMiddleware);
  
  router.get('/', orderController.getAllOrders);
  router.post('/', createOrderLimiter, validateCreateOrder, orderController.createOrder);
  
  return router;
};