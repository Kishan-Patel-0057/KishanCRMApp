import { useEffect, useState } from "react";
import type { DashboardSummary } from "@crmapp/shared";
import { apiFetch } from "../lib/api.js";
import { SectionHeader } from "../components/SectionHeader.js";
import { StatCard } from "../components/StatCard.js";
import { DataTable } from "../components/DataTable.js";

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<DashboardSummary>("/dashboard")
      .then(setSummary)
      .catch((requestError) => setError(requestError instanceof Error ? requestError.message : "Unable to load dashboard"));
  }, []);

  return (
    <div className="page-stack">
      <SectionHeader
        title="Sales dashboard"
        description="Track volume, pipeline health, and execution risk from one view."
      />
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="stats-grid">
        <StatCard label="Total leads" value={summary?.totalLeads ?? "..."} note="All open and converted prospects" accent="#F07220" />
        <StatCard label="Open deals" value={summary?.openDeals ?? "..."} note="Deals not yet won or lost" accent="#3B7EC8" />
        <StatCard label="Pipeline value" value={`$${summary?.pipelineValue ?? "..."}`} note="Current open pipeline" accent="#D43680" />
        <StatCard label="Overdue tasks" value={summary?.overdueTasks ?? "..."} note="Follow-ups needing action" accent="#7B3EA0" />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Upcoming tasks</h2>
          <DataTable
            columns={["title", "status", "priority", "dueDate"]}
            rows={(summary?.upcomingTasks ?? []).map((task) => ({
              title: task.title,
              status: task.status,
              priority: task.priority,
              dueDate: task.dueDate,
            }))}
          />
        </section>
        <section className="panel">
          <h2>Deals by stage</h2>
          <DataTable
            columns={["stage", "count", "value"]}
            rows={(summary?.dealsByStage ?? []).map((item) => ({
              stage: item.stage,
              count: item.count,
              value: `$${item.value}`,
            }))}
          />
        </section>
      </div>
    </div>
  );
}

