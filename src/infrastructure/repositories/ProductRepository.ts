import { Pool } from 'pg';
import { IProductRepository } from '../../domain/repositories/IProductRepository';
import { Product, CreateProductDTO, UpdateProductDTO } from '../../domain/entities/Product';

export class ProductRepository implements IProductRepository {
  constructor(private db: Pool) {}

  async findAll(): Promise<Product[]> {
    const result = await this.db.query(
      'SELECT * FROM products ORDER BY id'
    );
    return result.rows;
  }

  async findById(id: number): Promise<Product | null> {
    const result = await this.db.query(
      'SELECT * FROM products WHERE id = $1',
      [id]
    );
    return result.rows[0] || null;
  }

  async findByName(name: string): Promise<Product | null> {
    const result = await this.db.query(
      'SELECT * FROM products WHERE name = $1',
      [name]
    );
    return result.rows[0] || null;
  }

  async create(data: CreateProductDTO): Promise<Product> {
    const result = await this.db.query(
      `INSERT INTO products (name, description, price, stock, image_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [data.name, data.description, data.price, data.stock, data.image_url]
    );
    return result.rows[0];
  }

  async update(id: number, data: UpdateProductDTO): Promise<Product> {
    const updates: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (data.name !== undefined) {
      updates.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.description !== undefined) {
      updates.push(`description = $${paramIndex++}`);
      values.push(data.description);
    }
    if (data.price !== undefined) {
      updates.push(`price = $${paramIndex++}`);
      values.push(data.price);
    }
    if (data.stock !== undefined) {
      updates.push(`stock = $${paramIndex++}`);
      values.push(data.stock);
    }
    if (data.image_url !== undefined) {
      updates.push(`image_url = $${paramIndex++}`);
      values.push(data.image_url);
    }

    updates.push(`updated_at = CURRENT_TIMESTAMP`);

    values.push(id);
    const query = `
      UPDATE products 
      SET ${updates.join(', ')}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await this.db.query(query, values);
    return result.rows[0];
  }

  async delete(id: number): Promise<void> {
    await this.db.query('DELETE FROM products WHERE id = $1', [id]);
  }

  async updateStock(id: number, quantity: number): Promise<Product> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');
      
      const result = await client.query(
        `UPDATE products 
         SET stock = stock - $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2 AND stock >= $1
         RETURNING *`,
        [quantity, id]
      );

      if (result.rows.length === 0) {
        throw new Error('Insufficient stock');
      }

      await client.query('COMMIT');
      return result.rows[0];
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}