import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pool } from "../config/db.js";

const main = async () => {
  const filePath = join(process.cwd(), "../../database/migrations/001_init.sql");
  const sql = await readFile(filePath, "utf-8");
  await pool.query(sql);
  await pool.end();
  console.log("Database migration completed");
};

void main();

