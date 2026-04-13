import { query } from "../config/db.js";

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: "admin" | "sales_rep";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export const userRepository = {
  async findByEmail(email: string) {
    const result = await query<UserRow>(
      `SELECT id, full_name AS "fullName", email, password_hash AS "passwordHash", role, is_active AS "isActive",
        created_at AS "createdAt", updated_at AS "updatedAt"
       FROM users WHERE email = $1`,
      [email],
    );
    return result.rows[0] ?? null;
  },

  async findById(id: string) {
    const result = await query<UserRow>(
      `SELECT id, full_name AS "fullName", email, password_hash AS "passwordHash", role, is_active AS "isActive",
        created_at AS "createdAt", updated_at AS "updatedAt"
       FROM users WHERE id = $1`,
      [id],
    );
    return result.rows[0] ?? null;
  },

  async updatePassword(id: string, passwordHash: string): Promise<void> {
    const result = await query(
      `UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2`,
      [passwordHash, id],
    );
    if ((result.rowCount ?? 0) === 0) {
      throw new Error(`User not found: ${id}`);
    }
  },

  async listUsers() {
    const result = await query<Omit<UserRow, "passwordHash">>(
      `SELECT id, full_name AS "fullName", email, role, is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"
       FROM users ORDER BY created_at DESC`,
    );
    return result.rows;
  },

  async createUser(input: { fullName: string; email: string; passwordHash: string; role: UserRow["role"]; isActive: boolean }) {
    const result = await query<Omit<UserRow, "passwordHash">>(
      `INSERT INTO users (full_name, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive", created_at AS "createdAt", updated_at AS "updatedAt"`,
      [input.fullName, input.email, input.passwordHash, input.role, input.isActive],
    );
    return result.rows[0];
  },

  async updateUser(id: string, input: { fullName: string; email: string; role: UserRow["role"]; isActive: boolean }) {
    const result = await query<Omit<UserRow, "passwordHash">>(
      `UPDATE users
       SET full_name = $1, email = $2, role = $3, is_active = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING id, full_name AS "fullName", email, role, is_active AS "isActive",
                 created_at AS "createdAt", updated_at AS "updatedAt"`,
      [input.fullName, input.email, input.role, input.isActive, id],
    );
    return result.rows[0] ?? null;
  },

  async deleteUser(id: string): Promise<boolean> {
    const result = await query(`DELETE FROM users WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  },
};
