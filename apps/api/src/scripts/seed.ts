import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { pool } from "../config/db.js";

const main = async () => {
  const filePath = join(process.cwd(), "../../database/seeds/001_seed.sql");
  const sql = await readFile(filePath, "utf-8");
  await pool.query(sql);
  await pool.end();
  console.log("Database seed completed");
};

void main();

