import { Pool } from 'pg';
import { IOrderRepository } from '../../domain/repositories/IOrderRepository';
import { Order, CreateOrderDTO, OrderItem } from '../../domain/entities/Order';

export class OrderRepository implements IOrderRepository {
  constructor(private db: Pool) {}

  async findAll(userId?: number): Promise<Order[]> {
    let query = `
      SELECT o.*, 
             COALESCE(
               json_agg(
                 json_build_object(
                   'product_id', oi.product_id,
                   'product_name', oi.product_name,
                   'quantity', oi.quantity,
                   'price_at_time', oi.price_at_time
                 )
               ) FILTER (WHERE oi.id IS NOT NULL),
               '[]'
             ) as items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
    `;
    
    const values: any[] = [];
    if (userId) {
      query += ' WHERE o.user_id = $1';
      values.push(userId);
    }
    
    query += ' GROUP BY o.id ORDER BY o.created_at DESC';
    
    const result = await this.db.query(query, values);
    return result.rows;
  }

  async findById(id: number): Promise<Order | null> {
    const result = await this.db.query(
      `SELECT o.*, 
              COALESCE(
                json_agg(
                  json_build_object(
                    'product_id', oi.product_id,
                    'product_name', oi.product_name,
                    'quantity', oi.quantity,
                    'price_at_time', oi.price_at_time
                  )
                ) FILTER (WHERE oi.id IS NOT NULL),
                '[]'
              ) as items
       FROM orders o
       LEFT JOIN order_items oi ON o.id = oi.order_id
       WHERE o.id = $1
       GROUP BY o.id`,
      [id]
    );
    return result.rows[0] || null;
  }

  async create(orderData: CreateOrderDTO, userId: number): Promise<Order> {
    const client = await this.db.connect();
    
    try {
      await client.query('BEGIN');
      await client.query('SET TRANSACTION ISOLATION LEVEL SERIALIZABLE');

      let total = 0;
      const itemsWithDetails: OrderItem[] = [];

      for (const item of orderData.items) {
        const productResult = await client.query(
          'SELECT * FROM products WHERE id = $1 FOR UPDATE',
          [item.product_id]
        );

        if (productResult.rows.length === 0) {
          throw new Error(`Product with id ${item.product_id} not found`);
        }

        const product = productResult.rows[0];
        
        if (product.stock < item.quantity) {
          throw new Error(
            `Insufficient stock for product: ${product.name}. ` +
            `Available: ${product.stock}, Requested: ${item.quantity}`
          );
        }

        const updateResult = await client.query(
          `UPDATE products 
           SET stock = stock - $1, 
               updated_at = CURRENT_TIMESTAMP 
           WHERE id = $2 AND stock >= $1
           RETURNING *`,
          [item.quantity, item.product_id]
        );

        if (updateResult.rows.length === 0) {
          throw new Error(`Stock update failed for product: ${product.name}`);
        }

        const itemTotal = Number(product.price) * item.quantity;
        total += itemTotal;

        itemsWithDetails.push({
          product_id: item.product_id,
          quantity: item.quantity,
          price_at_time: product.price,
          product_name: product.name
        });
      }

      const orderResult = await client.query(
        `INSERT INTO orders (user_id, total, created_at) 
         VALUES ($1, $2, CURRENT_TIMESTAMP) 
         RETURNING *`,
        [userId, total]
      );

      const order = orderResult.rows[0];

      for (const item of itemsWithDetails) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, quantity, price_at_time, product_name)
           VALUES ($1, $2, $3, $4, $5)`,
          [order.id, item.product_id, item.quantity, item.price_at_time, item.product_name]
        );
      }

      await client.query('COMMIT');

      return {
        ...order,
        items: itemsWithDetails
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async getProductStock(productId: number): Promise<number> {
    const result = await this.db.query(
      'SELECT stock FROM products WHERE id = $1',
      [productId]
    );
    return result.rows[0]?.stock || 0;
  }
}