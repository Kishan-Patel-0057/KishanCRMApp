import { query } from "../config/db.js";

export const dashboardService = {
  async getSummary() {
    const [leadCount, dealMetrics, overdueTasks, upcomingTasks, dealsByStage] = await Promise.all([
      query<{ count: number }>("SELECT COUNT(*)::int AS count FROM leads"),
      query<{ count: number; value: string }>(
        "SELECT COUNT(*)::int AS count, COALESCE(SUM(value), 0)::text AS value FROM deals WHERE stage NOT IN ('won', 'lost')",
      ),
      query<{ count: number }>(
        "SELECT COUNT(*)::int AS count FROM tasks WHERE status <> 'done' AND due_date IS NOT NULL AND due_date < CURRENT_DATE",
      ),
      query(
        `SELECT id, title, description, status, priority, due_date AS "dueDate", owner_id AS "ownerId",
          lead_id AS "leadId", contact_id AS "contactId", deal_id AS "dealId", created_at AS "createdAt", updated_at AS "updatedAt"
         FROM tasks
         WHERE status <> 'done'
         ORDER BY due_date ASC NULLS LAST
         LIMIT 5`,
      ),
      query<{ stage: string; count: number; value: string }>(
        `SELECT stage, COUNT(*)::int AS count, COALESCE(SUM(value), 0)::text AS value
         FROM deals
         GROUP BY stage
         ORDER BY stage ASC`,
      ),
    ]);

    return {
      totalLeads: leadCount.rows[0]?.count ?? 0,
      openDeals: dealMetrics.rows[0]?.count ?? 0,
      pipelineValue: Number(dealMetrics.rows[0]?.value ?? 0),
      overdueTasks: overdueTasks.rows[0]?.count ?? 0,
      upcomingTasks: upcomingTasks.rows,
      dealsByStage: dealsByStage.rows.map((row: { stage: string; count: number; value: string }) => ({
        stage: row.stage,
        count: row.count,
        value: Number(row.value),
      })),
    };
  },
};
