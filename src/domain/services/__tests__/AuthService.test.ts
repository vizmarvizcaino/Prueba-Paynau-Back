import { AuthService } from '../AuthService';
import { UserRepository } from '../../../infrastructure/repositories/UserRepository';
import bcrypt from 'bcryptjs';
import * as jwtConfig from '../../../infrastructure/auth/jwt';

jest.mock('bcryptjs');
jest.mock('../../../infrastructure/auth/jwt');

describe('AuthService', () => {
  let authService: AuthService;
  let mockUserRepository: jest.Mocked<UserRepository>;

  beforeEach(() => {
    mockUserRepository = {
      findByEmail: jest.fn(),
    } as unknown as jest.Mocked<UserRepository>;
    
    authService = new AuthService(mockUserRepository);
    jest.clearAllMocks();
  });

  it('should return token and user logic on valid credentials', async () => {
    const mockUser = { id: 1, email: 'admin@test.com', password: 'hashedpassword' };
    mockUserRepository.findByEmail.mockResolvedValueOnce(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(true);
    (jwtConfig.generateToken as jest.Mock).mockReturnValueOnce('mocked_token');

    const result = await authService.login('admin@test.com', 'password123');

    expect(mockUserRepository.findByEmail).toHaveBeenCalledWith('admin@test.com');
    expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedpassword');
    expect(jwtConfig.generateToken).toHaveBeenCalledWith(1, 'admin@test.com');
    expect(result).toEqual({
      token: 'mocked_token',
      user: { id: 1, email: 'admin@test.com' }
    });
  });

  it('should return null if user is not found', async () => {
    mockUserRepository.findByEmail.mockResolvedValueOnce(null);

    const result = await authService.login('nonexistent@test.com', 'password123');

    expect(result).toBeNull();
    expect(bcrypt.compare).not.toHaveBeenCalled();
  });

  it('should return null if password is valid', async () => {
    const mockUser = { id: 1, email: 'admin@test.com', password: 'hashedpassword' };
    mockUserRepository.findByEmail.mockResolvedValueOnce(mockUser);
    (bcrypt.compare as jest.Mock).mockResolvedValueOnce(false);

    const result = await authService.login('admin@test.com', 'wrongpassword');

    expect(result).toBeNull();
  });
});
