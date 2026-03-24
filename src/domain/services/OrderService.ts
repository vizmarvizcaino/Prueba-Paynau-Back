import { IOrderRepository } from '../repositories/IOrderRepository';
import { IProductRepository } from '../repositories/IProductRepository';
import { CreateOrderDTO, Order } from '../entities/Order';

export class OrderService {
  constructor(
    private orderRepository: IOrderRepository,
    private productRepository: IProductRepository
  ) {}

  async getAllOrders(userId?: number): Promise<Order[]> {
    return await this.orderRepository.findAll(userId);
  }

  async createOrder(orderData: CreateOrderDTO, userId: number): Promise<Order> {

    if (!orderData.items || orderData.items.length === 0) {
      throw new Error('Order must contain at least one item');
    }

    for (const item of orderData.items) {
      if (item.quantity <= 0) {
        throw new Error('Quantity must be greater than 0');
      }
      
      const product = await this.productRepository.findById(item.product_id);
      if (!product) {
        throw new Error(`Product with id ${item.product_id} not found`);
      }
      
      if (product.stock < item.quantity) {
        throw new Error(`Insufficient stock for product: ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`);
      }
    }

    try {
      const order = await this.orderRepository.create(orderData, userId);
      return order;
    } catch (error: any) {
      if (error.message.includes('Insufficient stock')) {
        throw new Error('Stock conflict: Some items are no longer available. Please try again.');
      }
      throw error;
    }
  }

  async getOrderById(id: number): Promise<Order | null> {
    return await this.orderRepository.findById(id);
  }
}