import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { pool, initDatabase } from './infrastructure/database/connection';
import { ProductRepository } from './infrastructure/repositories/ProductRepository';
import { OrderRepository } from './infrastructure/repositories/OrderRepository';
import { ProductService } from './domain/services/ProductService';
import { OrderService } from './domain/services/OrderService';
import { ProductController } from './interfaces/http/controllers/ProductController';
import { OrderController } from './interfaces/http/controllers/OrderController';
import { AuthController } from './interfaces/http/controllers/AuthController';
import { createProductRoutes } from './interfaces/http/routes/productRoutes';
import { createOrderRoutes } from './interfaces/http/routes/orderRoutes';
import { createAuthRoutes } from './interfaces/http/routes/authRoutes';
import { errorHandler } from './interfaces/http/middlewares/errorHandler';
import { UserRepository } from './infrastructure/repositories/UserRepository';
import { AuthService } from './domain/services/AuthService';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['http://localhost:3000', 'http://frontend:3000']
    : '*'
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api', limiter);

// Body parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Initialize repositories
const productRepository = new ProductRepository(pool);
const orderRepository = new OrderRepository(pool);
const userRepository = new UserRepository(pool);

// Initialize services
const productService = new ProductService(productRepository);
const orderService = new OrderService(orderRepository, productRepository);
const authService = new AuthService(userRepository);

// Initialize controllers
const productController = new ProductController(productService);
const orderController = new OrderController(orderService);
const authController = new AuthController(authService);

// Routes
app.use('/api/products', createProductRoutes(productController));
app.use('/api/orders', createOrderRoutes(orderController));
app.use('/api/auth', createAuthRoutes(authController));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling
app.use(errorHandler);

// Initialize database
initDatabase().catch(console.error);

export default app;