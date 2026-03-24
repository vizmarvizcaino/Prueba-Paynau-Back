import { IProductRepository } from "../repositories/IProductRepository";
import {
  Product,
  CreateProductDTO,
  UpdateProductDTO,
} from "../entities/Product";

export class ProductService {
  constructor(private productRepository: IProductRepository) {}

  async getAllProducts(): Promise<Product[]> {
    return await this.productRepository.findAll();
  }

  async getProductById(id: number): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new Error("Product not found");
    }
    return product;
  }

  async createProduct(data: CreateProductDTO): Promise<Product> {
    const existingProduct = await this.productRepository.findByName(data.name);
    if (existingProduct) {
      throw new Error("Product with this name already exists");
    }

    return await this.productRepository.create(data);
  }

  async updateProduct(id: number, data: UpdateProductDTO): Promise<Product> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new Error("Product not found");
    }

    if (data.name && data.name !== product.name) {
      const existingProduct = await this.productRepository.findByName(
        data.name,
      );
      if (existingProduct && existingProduct.id !== id) {
        throw new Error("Product with this name already exists");
      }
    }

    return await this.productRepository.update(id, data);
  }

  async deleteProduct(id: number): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new Error("Product not found");
    }

    await this.productRepository.delete(id);
  }

  async checkStock(productId: number, quantity: number): Promise<boolean> {
    const product = await this.productRepository.findById(productId);
    if (!product) {
      return false;
    }
    return product.stock >= quantity;
  }
}
