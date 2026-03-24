import { Request, Response } from 'express';
import { AuthService } from '../../../domain/services/AuthService';

export class AuthController {
  constructor(private authService: AuthService) {}

  login = async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        res.status(400).json({ error: 'Email and password are required' });
        return;
      }

      const result = await this.authService.login(email, password);

      if (!result) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      res.status(200).json(result);
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };
}
