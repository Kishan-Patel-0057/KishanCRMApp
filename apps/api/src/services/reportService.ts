import { query } from "../config/db.js";

export const reportService = {
  async getSummary() {
    const [dealsByStage, leadConversion, repActivity] = await Promise.all([
      query<{ stage: string; count: number; value: string }>(
        `SELECT stage, COUNT(*)::int AS count, COALESCE(SUM(value), 0)::text AS value
         FROM deals
         GROUP BY stage
         ORDER BY stage ASC`,
      ),
      query<{ total: number; converted: number }>(
        `SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE status = 'converted')::int AS converted
         FROM leads`,
      ),
      query<{ ownerId: string; ownerName: string; openTasks: number; openDeals: number }>(
        `SELECT
          u.id AS "ownerId",
          u.full_name AS "ownerName",
          COUNT(DISTINCT t.id) FILTER (WHERE t.status <> 'done')::int AS "openTasks",
          COUNT(DISTINCT d.id) FILTER (WHERE d.stage NOT IN ('won', 'lost'))::int AS "openDeals"
         FROM users u
         LEFT JOIN tasks t ON t.owner_id = u.id
         LEFT JOIN deals d ON d.owner_id = u.id
         GROUP BY u.id, u.full_name
         ORDER BY u.full_name ASC`,
      ),
    ]);

    const totals = leadConversion.rows[0] ?? { total: 0, converted: 0 };

    return {
      dealsByStage: dealsByStage.rows.map((row: { stage: string; count: number; value: string }) => ({
        stage: row.stage,
        count: row.count,
        value: Number(row.value),
      })),
      leadConversion: {
        total: totals.total,
        converted: totals.converted,
        rate: totals.total > 0 ? Number(((totals.converted / totals.total) * 100).toFixed(2)) : 0,
      },
      repActivity: repActivity.rows,
    };
  },
};
