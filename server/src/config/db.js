import { Pool, types } from "pg";
import dotenv from "dotenv";

dotenv.config();

types.setTypeParser(1082, (val) => val);

const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

try {
  const client = await pool.connect();
  console.log("PostgreSQL Connected Successfully");
  client.release();
} catch (error) {
  console.error("Failed to connect PostgreSQL");
  console.error(error.message);
}

export default pool;
