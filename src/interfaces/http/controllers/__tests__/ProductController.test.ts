import { ProductController } from '../ProductController';
import { ProductService } from '../../../../domain/services/ProductService';
import { Request, Response } from 'express';

describe('ProductController', () => {
  let productController: ProductController;
  let mockProductService: jest.Mocked<ProductService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJsonResponse: jest.Mock;
  let mockStatusResponse: jest.Mock;

  beforeEach(() => {
    mockProductService = {
      getAllProducts: jest.fn(),
      getProductById: jest.fn(),
      createProduct: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn(),
    } as unknown as jest.Mocked<ProductService>;

    productController = new ProductController(mockProductService);

    mockJsonResponse = jest.fn();
    mockStatusResponse = jest.fn().mockReturnValue({ json: mockJsonResponse });

    mockRequest = {
      body: {},
      params: {},
    };

    mockResponse = {
      json: mockJsonResponse,
      status: mockStatusResponse,
    };
  });

  describe('getAllProducts', () => {
    it('should return 200 and products on success', async () => {
      const mockProducts = [{ id: 1, name: 'Product 1', description: 'Desc', price: 10, stock: 5, image_url: 'https://example.com/image.jpg', created_at: new Date(), updated_at: new Date() }];
      mockProductService.getAllProducts.mockResolvedValueOnce(mockProducts);

      await productController.getAllProducts(mockRequest as Request, mockResponse as Response);

      expect(mockProductService.getAllProducts).toHaveBeenCalled();
      expect(mockJsonResponse).toHaveBeenCalledWith(mockProducts);
    });

    it('should return 500 on error', async () => {
      mockProductService.getAllProducts.mockRejectedValueOnce(new Error('Database error'));

      await productController.getAllProducts(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('getProductById', () => {
    it('should return 200 and product on success', async () => {
      const mockProduct = { id: 1, name: 'Product 1', description: 'Desc', price: 10, stock: 5, image_url: 'https://example.com/image.jpg', created_at: new Date(), updated_at: new Date() };
      mockRequest.params = { id: '1' };
      mockProductService.getProductById.mockResolvedValueOnce(mockProduct);

      await productController.getProductById(mockRequest as Request, mockResponse as Response);

      expect(mockProductService.getProductById).toHaveBeenCalledWith(1);
      expect(mockJsonResponse).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 404 if product not found', async () => {
      mockRequest.params = { id: '1' };
      mockProductService.getProductById.mockRejectedValueOnce(new Error('Product not found'));

      await productController.getProductById(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(404);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 500 on other error', async () => {
      mockRequest.params = { id: '1' };
      mockProductService.getProductById.mockRejectedValueOnce(new Error('Database error'));

      await productController.getProductById(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('createProduct', () => {
    it('should return 201 and product on success', async () => {
      const mockProduct = { id: 1, name: 'New Product', description: 'Desc', price: 10, stock: 5, image_url: 'https://example.com/image.jpg', created_at: new Date(), updated_at: new Date() };
      mockRequest.body = { name: 'New Product' };
      mockProductService.createProduct.mockResolvedValueOnce(mockProduct);

      await productController.createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockProductService.createProduct).toHaveBeenCalledWith(mockRequest.body);
      expect(mockStatusResponse).toHaveBeenCalledWith(201);
      expect(mockJsonResponse).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 409 if product already exists', async () => {
      mockRequest.body = { name: 'Existing Product' };
      mockProductService.createProduct.mockRejectedValueOnce(new Error('Product already exists'));

      await productController.createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(409);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product already exists' });
    });

    it('should return 500 on other error', async () => {
      mockRequest.body = { name: 'New Product' };
      mockProductService.createProduct.mockRejectedValueOnce(new Error('Database error'));

      await productController.createProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('updateProduct', () => {
    it('should return 200 and product on success', async () => {
      const mockProduct = { id: 1, name: 'Updated Product', description: 'Desc', price: 10, stock: 5, image_url: 'https://example.com/image.jpg', created_at: new Date(), updated_at: new Date() };
      mockRequest.params = { id: '1' };
      mockRequest.body = { name: 'Updated Product' };
      mockProductService.updateProduct.mockResolvedValueOnce(mockProduct);

      await productController.updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockProductService.updateProduct).toHaveBeenCalledWith(1, mockRequest.body);
      expect(mockJsonResponse).toHaveBeenCalledWith(mockProduct);
    });

    it('should return 404 if product not found', async () => {
      mockRequest.params = { id: '1' };
      mockRequest.body = { name: 'Updated Product' };
      mockProductService.updateProduct.mockRejectedValueOnce(new Error('Product not found'));

      await productController.updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(404);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 409 if product already exists', async () => {
      mockRequest.params = { id: '1' };
      mockRequest.body = { name: 'Updated Product' };
      mockProductService.updateProduct.mockRejectedValueOnce(new Error('Product already exists'));

      await productController.updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(409);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product already exists' });
    });

    it('should return 500 on other error', async () => {
      mockRequest.params = { id: '1' };
      mockRequest.body = { name: 'Updated Product' };
      mockProductService.updateProduct.mockRejectedValueOnce(new Error('Database error'));

      await productController.updateProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });

  describe('deleteProduct', () => {
    it('should return 204 on success', async () => {
      mockRequest.params = { id: '1' };
      mockProductService.deleteProduct.mockResolvedValueOnce(undefined);

      await productController.deleteProduct(mockRequest as Request, mockResponse as Response);

      expect(mockProductService.deleteProduct).toHaveBeenCalledWith(1);
      expect(mockStatusResponse).toHaveBeenCalledWith(204);
    });

    it('should return 404 if product not found', async () => {
      mockRequest.params = { id: '1' };
      mockProductService.deleteProduct.mockRejectedValueOnce(new Error('Product not found'));

      await productController.deleteProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(404);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Product not found' });
    });

    it('should return 500 on other error', async () => {
      mockRequest.params = { id: '1' };
      mockProductService.deleteProduct.mockRejectedValueOnce(new Error('Database error'));

      await productController.deleteProduct(mockRequest as Request, mockResponse as Response);

      expect(mockStatusResponse).toHaveBeenCalledWith(500);
      expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Internal server error' });
    });
  });
});