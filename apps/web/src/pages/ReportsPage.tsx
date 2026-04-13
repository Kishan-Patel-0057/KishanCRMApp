import { useEffect, useState } from "react";
import { SectionHeader } from "../components/SectionHeader.js";
import { DataTable } from "../components/DataTable.js";
import { apiFetch } from "../lib/api.js";

interface ReportSummary {
  dealsByStage: Array<{ stage: string; count: number; value: number }>;
  leadConversion: { total: number; converted: number; rate: number };
  repActivity: Array<{ ownerName: string; openTasks: number; openDeals: number }>;
}

export function ReportsPage() {
  const [report, setReport] = useState<ReportSummary | null>(null);

  useEffect(() => {
    apiFetch<ReportSummary>("/reports").then(setReport).catch(() => undefined);
  }, []);

  return (
    <div className="page-stack">
      <SectionHeader title="Reports" description="Operational reporting for sales managers and admins." />
      <div className="stats-grid">
        <article className="stat-card">
          <span>Lead conversion</span>
          <strong>{report?.leadConversion.rate ?? 0}%</strong>
          <small>
            {report?.leadConversion.converted ?? 0} of {report?.leadConversion.total ?? 0} leads converted
          </small>
        </article>
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <h2>Deals by stage</h2>
          <DataTable
            columns={["stage", "count", "value"]}
            rows={(report?.dealsByStage ?? []).map((item) => ({
              stage: item.stage,
              count: item.count,
              value: `$${item.value}`,
            }))}
          />
        </section>
        <section className="panel">
          <h2>Rep activity</h2>
          <DataTable
            columns={["ownerName", "openTasks", "openDeals"]}
            rows={(report?.repActivity ?? []).map((row) => row)}
          />
        </section>
      </div>
    </div>
  );
}

