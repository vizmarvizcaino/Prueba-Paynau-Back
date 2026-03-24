import { Order, CreateOrderDTO } from '../entities/Order';

export interface IOrderRepository {
  findAll(userId?: number): Promise<Order[]>;
  findById(id: number): Promise<Order | null>;
  create(order: CreateOrderDTO, userId: number): Promise<Order>;
  getProductStock(productId: number): Promise<number>;
}