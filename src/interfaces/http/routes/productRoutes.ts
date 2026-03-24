import { Router } from 'express';
import { ProductController } from '../controllers/ProductController';
import { authMiddleware } from '../middlewares/auth';
import { validateCreateProduct, validateUpdateProduct } from '../../validators/productValidator';

export const createProductRoutes = (productController: ProductController) => {
  const router = Router();
  
  router.use(authMiddleware);
  
  router.get('/', productController.getAllProducts);
  router.get('/:id', productController.getProductById);
  router.post('/', validateCreateProduct, productController.createProduct);
  router.put('/:id', validateUpdateProduct, productController.updateProduct);
  router.delete('/:id', productController.deleteProduct);
  
  return router;
};