import { Request, Response } from 'express';
import { OrderService } from '../../../domain/services/OrderService';

export class OrderController {
  constructor(private orderService: OrderService) {}

  getAllOrders = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;
      const orders = await this.orderService.getAllOrders(userId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  createOrder = async (req: Request, res: Response): Promise<void> => {
    try {
      const userId = (req as any).user?.userId;
      const order = await this.orderService.createOrder(req.body, userId);
      res.status(201).json(order);
    } catch (error: any) {
      if (error.message.includes('not found') || error.message.includes('Insufficient stock')) {
        res.status(400).json({ error: error.message });
      } else {
        res.status(500).json({ error: 'Internal server error' });
      }
    }
  };
}