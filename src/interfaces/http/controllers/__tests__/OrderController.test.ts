import { OrderController } from '../OrderController';
import { OrderService } from '../../../../domain/services/OrderService';
import { Request, Response } from 'express';

describe('OrderController', () => {
  let orderController: OrderController;
  let mockOrderService: jest.Mocked<OrderService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJsonResponse: jest.Mock;
  let mockStatusResponse: jest.Mock;

  beforeEach(() => {
    mockOrderService = {
      getAllOrders: jest.fn(),
      createOrder: jest.fn(),
    } as unknown as jest.Mocked<OrderService>;

    orderController = new OrderController(mockOrderService);

    mockJsonResponse = jest.fn();
    mockStatusResponse = jest.fn().mockReturnValue({ json: mockJsonResponse });

    mockRequest = {
      body: {},
    };

    (mockRequest as any).user = { userId: 1 };

    mockResponse = {
      json: mockJsonResponse,
      status: mockStatusResponse,
    };
  });

  describe('getAllOrders', () => {
    it('should return 200 and orders on success', async () => {
      const mockOrders = [{ id: 1, user_id: 1, total: 100, items: [], created_at: new Date() }];
      mockOrderService.getAllOrders.mockResolvedValueOnce(mockOrders);

      await orderController.getAllOrders(mockRequest as Request, mockResponse as Response);

      expect(mockOrderService.getAllOrders).toHaveBeenCalledWith(1);
      expect(mockJsonResponse).toHaveBeenCalledWith(mockOrders);
    });

    it('should return 500 on error', async () => {
      mockOrderService.getAllOrders.mockRejectedValueOnce(new Error('Database error'));

      await orderController.getAllOrders(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('createOrder', () => {
    it('should return 201 and order on success', async () => {
      const mockOrder = { id: 1, user_id: 1, total: 100, items: [], created_at: new Date() };
      mockRequest.body = { items: [] };
      mockOrderService.createOrder.mockResolvedValueOnce(mockOrder);

      await orderController.createOrder(mockRequest as Request, mockResponse as Response);

      expect(mockOrderService.createOrder).toHaveBeenCalledWith(mockRequest.body, 1);
      expect(mockStatusResponse).toHaveBeenCalledWith(201);
      expect(mockJsonResponse).toHaveBeenCalledWith(mockOrder);
    });

    it('should return 400 if product not found or insufficient stock', async () => {
      mockRequest.body = { items: [] };
      mockOrderService.createOrder.mockRejectedValueOnce(new Error('Product not found'));

      await orderController.createOrder(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(400);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 400 if insufficient stock', async () => {
      mockRequest.body = { items: [] };
      mockOrderService.createOrder.mockRejectedValueOnce(new Error('Insufficient stock'));

      await orderController.createOrder(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(400);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Insufficient stock' });
    });

    it('should return 500 on other error', async () => {
      mockRequest.body = { items: [] };
      mockOrderService.createOrder.mockRejectedValueOnce(new Error('Database error'));

      await orderController.createOrder(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });
});