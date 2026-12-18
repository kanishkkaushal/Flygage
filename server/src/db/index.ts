import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { config } from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import * as schema from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.join(__dirname, "../../../.env") });

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.warn("⚠️ DATABASE_URL is not set. Set it in .env or your host environment variables.");
}

export const pool = new pg.Pool({
  connectionString,
  ssl: connectionString && !connectionString.includes("localhost") && !connectionString.includes("127.0.0.1")
    ? { rejectUnauthorized: false }
    : false,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 15000,
});

// Prevent unhandled pool errors (e.g. when Neon scales to zero and closes idle sockets) from crashing Node
pool.on("error", (err) => {
  console.error("⚠️ Unexpected PostgreSQL pool error (idle client):", err.message);
});

export const db = drizzle(pool, { schema });
