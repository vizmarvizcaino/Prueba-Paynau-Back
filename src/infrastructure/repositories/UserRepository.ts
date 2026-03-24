import { Pool } from 'pg';
import { User } from '../../domain/entities/User';

export class UserRepository {
  constructor(private pool: Pool) {}

  async findByEmail(email: string): Promise<User | null> {
    const result = await this.pool.query(
      'SELECT id, email, password, created_at as "createdAt", updated_at as "updatedAt" FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return null;
    }

    return result.rows[0];
  }
}
