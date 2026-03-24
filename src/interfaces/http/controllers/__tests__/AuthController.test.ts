import { AuthController } from '../AuthController';
import { AuthService } from '../../../../domain/services/AuthService';
import { Request, Response } from 'express';

describe('AuthController', () => {
  let authController: AuthController;
  let mockAuthService: jest.Mocked<AuthService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let mockJsonResponse: jest.Mock;
  let mockStatusResponse: jest.Mock;

  beforeEach(() => {
    mockAuthService = {
      login: jest.fn(),
    } as unknown as jest.Mocked<AuthService>;

    authController = new AuthController(mockAuthService);

    mockJsonResponse = jest.fn();
    mockStatusResponse = jest.fn().mockReturnValue({ json: mockJsonResponse });
    
    mockRequest = {
      body: {}
    };
    
    mockResponse = {
      status: mockStatusResponse,
    };
  });

  it('should return 400 if email or password are missing', async () => {
    mockRequest.body = { email: 'test@example.com' }; // missing password
    
    await authController.login(mockRequest as Request, mockResponse as Response);

    expect(mockStatusResponse).toHaveBeenCalledWith(400);
    expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Email and password are required' });
  });

  it('should return 401 if credentials are invalid', async () => {
    mockRequest.body = { email: 'test@example.com', password: 'wrong' };
    mockAuthService.login.mockResolvedValueOnce(null);
    
    await authController.login(mockRequest as Request, mockResponse as Response);

    expect(mockStatusResponse).toHaveBeenCalledWith(401);
    expect(mockJsonResponse).toHaveBeenCalledWith({ error: 'Invalid credentials' });
  });

  it('should return 200 and token on success', async () => {
    mockRequest.body = { email: 'test@example.com', password: 'correct' };
    const mockServiceResult = { token: 'token123', user: { id: 1, email: 'test@example.com' } };
    mockAuthService.login.mockResolvedValueOnce(mockServiceResult);
    
    await authController.login(mockRequest as Request, mockResponse as Response);

    expect(mockStatusResponse).toHaveBeenCalledWith(200);
    expect(mockJsonResponse).toHaveBeenCalledWith(mockServiceResult);
  });
});
