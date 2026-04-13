import type { QueryResultRow } from "pg";
import { query } from "../config/db.js";

export interface ListParams {
  page: number;
  pageSize: number;
  search?: string;
  sortBy?: string;
  sortOrder: "asc" | "desc";
}

export interface EntityConfig {
  table: string;
  select: string[];
  searchableColumns: string[];
  defaultSort: string;
}

export class BaseRepository<T extends QueryResultRow> {
  constructor(private readonly config: EntityConfig) {}

  async list(params: ListParams) {
    const offset = (params.page - 1) * params.pageSize;
    const allowedSorts = this.config.select
      .map((field) => {
        const match = field.match(/^([a-z_]+)(?:\s+AS\s+"?([A-Za-z0-9_]+)"?)?$/i);
        return match?.[2] ?? match?.[1];
      })
      .filter(Boolean) as string[];
    const sortColumn = allowedSorts.includes(params.sortBy ?? "") ? params.sortBy : this.config.defaultSort;
    const clauses: string[] = [];
    const values: unknown[] = [];

    if (params.search && this.config.searchableColumns.length > 0) {
      const patternIndex = values.push(`%${params.search}%`);
      clauses.push(
        `(${this.config.searchableColumns.map((column) => `${column} ILIKE $${patternIndex}`).join(" OR ")})`,
      );
    }

    const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
    const countSql = `SELECT COUNT(*)::int AS total FROM ${this.config.table} ${whereClause}`;
    const listSql = `
      SELECT ${this.config.select.join(", ")}
      FROM ${this.config.table}
      ${whereClause}
      ORDER BY ${sortColumn} ${params.sortOrder}
      LIMIT $${values.length + 1}
      OFFSET $${values.length + 2}
    `;

    const countResult = await query<{ total: number }>(countSql, values);
    const listResult = await query<T>(listSql, [...values, params.pageSize, offset]);

    return {
      data: listResult.rows,
      total: countResult.rows[0]?.total ?? 0,
    };
  }

  async getById(id: string) {
    const result = await query<T>(`SELECT ${this.config.select.join(", ")} FROM ${this.config.table} WHERE id = $1`, [id]);
    return result.rows[0] ?? null;
  }

  async create(payload: Record<string, unknown>) {
    const keys = Object.keys(payload);
    const values = Object.values(payload);
    const placeholders = values.map((_, index) => `$${index + 1}`).join(", ");
    const columns = keys.join(", ");
    const result = await query<T>(
      `INSERT INTO ${this.config.table} (${columns}) VALUES (${placeholders}) RETURNING ${this.config.select.join(", ")}`,
      values,
    );
    return result.rows[0];
  }

  async update(id: string, payload: Record<string, unknown>) {
    const keys = Object.keys(payload);
    const values = Object.values(payload);

    if (keys.length === 0) {
      return this.getById(id);
    }

    const assignments = keys.map((key, index) => `${key} = $${index + 1}`).join(", ");
    const result = await query<T>(
      `UPDATE ${this.config.table} SET ${assignments}, updated_at = NOW() WHERE id = $${keys.length + 1} RETURNING ${this.config.select.join(", ")}`,
      [...values, id],
    );
    return result.rows[0] ?? null;
  }

  async remove(id: string) {
    const result = await query<T>(
      `DELETE FROM ${this.config.table} WHERE id = $1 RETURNING ${this.config.select.join(", ")}`,
      [id],
    );
    return result.rows[0] ?? null;
  }
}
