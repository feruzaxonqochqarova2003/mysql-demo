import mysql from 'mysql2/promise';

const headers = { 'Content-Type': 'application/json' };

export async function handler(event) {
  let conn;
  try {
    conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 4000),
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
    });

    if (event.httpMethod === 'POST') {
      const body = JSON.parse(event.body || '{}');
      const name = (body.name || '').trim().slice(0, 100);
      if (!name) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: 'Ism kerak' }) };
      }
      await conn.execute('INSERT INTO notes (name) VALUES (?)', [name]);
    }

    const [rows] = await conn.execute(
      'SELECT id, name, created_at FROM notes ORDER BY id DESC'
    );
    return { statusCode: 200, headers, body: JSON.stringify(rows) };
  } catch (e) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
  } finally {
    if (conn) await conn.end();
  }
}
