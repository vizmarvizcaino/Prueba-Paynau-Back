import bcrypt from 'bcryptjs';
import { generateToken } from '../../infrastructure/auth/jwt';
import { UserRepository } from '../../infrastructure/repositories/UserRepository';

export class AuthService {
  constructor(private userRepository: UserRepository) {}

  async login(email: string, password: string): Promise<{ token: string; user: { id: number; email: string } } | null> {
    const user = await this.userRepository.findByEmail(email);

    if (!user || !user.password) {
      return null;
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return null;
    }

    const token = generateToken(user.id, user.email);

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    };
  }
}
