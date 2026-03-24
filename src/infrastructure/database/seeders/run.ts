import { pool } from "../connection";

async function runSeeders() {
  let client;

  try {
    console.log("Running seeders...");
    client = await pool.connect();
    await client.query("BEGIN");

    console.log("Inserting products with images...");
    const products = [
      {
        name: "Laptop Pro",
        description: "High performance laptop with 16GB RAM and 512GB SSD",
        price: 1200.0,
        stock: 50,
        image_url: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
      },
      {
        name: "Wireless Mouse",
        description: "Ergonomic wireless mouse with 2.4GHz connection",
        price: 45.99,
        stock: 200,
        image_url: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400",
      },
      {
        name: "Mechanical Keyboard",
        description: "RGB mechanical keyboard with blue switches",
        price: 89.5,
        stock: 150,
        image_url: "https://images.unsplash.com/photo-1595225476474-87563907a212?w=400",
      },
      {
        name: "4K Monitor",
        description: "Ultra HD 27 inch monitor with IPS panel",
        price: 350.0,
        stock: 80,
        image_url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
      },
      {
        name: "USB-C Hub",
        description: "7-in-1 USB-C adapter with HDMI, USB 3.0, and SD card reader",
        price: 29.99,
        stock: 300,
        image_url: "https://images.unsplash.com/photo-1606229365485-93a3b8ee0385?w=400",
      },
      {
        name: "Noise Cancelling Headphones",
        description: "Wireless headphones with active noise cancellation",
        price: 199.99,
        stock: 75,
        image_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400",
      },
      {
        name: "Smart Watch",
        description: "Fitness tracker with heart rate monitor",
        price: 299.99,
        stock: 45,
        image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      },
      {
        name: "External SSD",
        description: "1TB portable SSD with USB 3.2",
        price: 129.99,
        stock: 120,
        image_url: "https://images.unsplash.com/photo-1597852074816-d933c7d2b988?w=400",
      },
    ];

    for (const product of products) {
      await client.query(
        `
        INSERT INTO products (name, description, price, stock, image_url)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (name) DO UPDATE SET
          description = EXCLUDED.description,
          price = EXCLUDED.price,
          stock = EXCLUDED.stock,
          image_url = EXCLUDED.image_url
      `,
        [product.name, product.description, product.price, product.stock, product.image_url],
      );
    }

    const userResult = await client.query(
      `SELECT id FROM users WHERE email = 'admin@paynau.com'`,
    );
    if (userResult.rows.length > 0) {
      console.log("Inserting sample order for admin user...");
      const userId = userResult.rows[0].id;

      const productResult = await client.query(
        `SELECT id, name, price FROM products LIMIT 2`,
      );
      if (productResult.rows.length >= 2) {
        const p1 = productResult.rows[0];
        const p2 = productResult.rows[1];
        const total = parseFloat(p1.price) * 1 + parseFloat(p2.price) * 2;

        const orderResult = await client.query(
          `
          INSERT INTO orders (user_id, total)
          VALUES ($1, $2)
          RETURNING id
        `,
          [userId, total],
        );

        const orderId = orderResult.rows[0].id;

        await client.query(
          `
          INSERT INTO order_items (order_id, product_id, quantity, price_at_time, product_name)
          VALUES 
            ($1, $2, $3, $4, $5),
            ($1, $6, $7, $8, $9)
        `,
          [orderId, p1.id, 1, p1.price, p1.name, p2.id, 2, p2.price, p2.name],
        );
      }
    }

    await client.query("COMMIT");
    console.log("Seeders completed successfully ✅");
  } catch (error) {
    if (client) await client.query("ROLLBACK");
    console.error("Seeder error ❌:", error);
  } finally {
    if (client) client.release();
    process.exit(0);
  }
}

runSeeders();