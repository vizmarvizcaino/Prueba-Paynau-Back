import { pool } from '../connection';

async function rollback() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    await client.query('DROP TABLE IF EXISTS order_items CASCADE');
    await client.query('DROP TABLE IF EXISTS orders CASCADE');
    await client.query('DROP TABLE IF EXISTS products CASCADE');
    await client.query('DROP TABLE IF EXISTS users CASCADE');

    await client.query('COMMIT');

    console.log('Rollback completo ✅');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error en rollback ❌', error);
  } finally {
    client.release();
    process.exit(0);
  }
}

rollback();