import { UserRepository } from '../UserRepository';
import { Pool } from 'pg';

describe('UserRepository', () => {
  let userRepository: UserRepository;
  let mockPool: jest.Mocked<Pool>;

  beforeEach(() => {
    mockPool = {
      query: jest.fn(),
    } as unknown as jest.Mocked<Pool>;
    
    userRepository = new UserRepository(mockPool);
  });

  it('should return a user if found', async () => {
    const mockUser = { id: 1, email: 'admin@paynau.com', password: 'hash' };
    mockPool.query.mockResolvedValueOnce({ rows: [mockUser], rowCount: 1 } as never);

    const user = await userRepository.findByEmail('admin@paynau.com');
    
    expect(mockPool.query).toHaveBeenCalledWith(
      expect.stringContaining('SELECT id, email, password'),
      ['admin@paynau.com']
    );
    expect(user).toEqual(mockUser);
  });

  it('should return null if not found', async () => {
    mockPool.query.mockResolvedValueOnce({ rows: [], rowCount: 0 } as never);

    const user = await userRepository.findByEmail('nonexistent@example.com');
    
    expect(user).toBeNull();
  });
});
