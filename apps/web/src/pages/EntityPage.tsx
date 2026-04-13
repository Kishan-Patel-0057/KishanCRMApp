import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { EntityViewConfig } from "@crmapp/shared";
import { SectionHeader } from "../components/SectionHeader.js";
import { DataTable } from "../components/DataTable.js";
import { apiFetch } from "../lib/api.js";
import { formatLabel } from "../lib/formatLabel.js";

export function EntityPage({ config }: { config?: EntityViewConfig }) {
  const [rows, setRows] = useState<Array<Record<string, string | number | null>>>([]);
  const [formState, setFormState] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const columns = useMemo(() => config?.fields.map((field) => field.name) ?? [], [config]);

  const load = async () => {
    if (!config) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await apiFetch<{ data: Array<Record<string, string | number | null>> }>(
        `/${config.path}?page=1&pageSize=20`,
      );
      setRows(response.data);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [config?.path]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!config) {
      return;
    }

    try {
      await apiFetch(`/${config.path}`, {
        method: "POST",
        body: JSON.stringify(formState),
      });
      setFormState({});
      await load();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to create record");
    }
  };

  if (!config) {
    return (
      <div className="page-stack">
        <div className="error-banner">This workspace is not configured by the backend.</div>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <SectionHeader title={config.title} description={config.description} />
      {error ? <div className="error-banner">{error}</div> : null}
      <div className="entity-layout">
        <section className="panel">
          <h2>{config.title} register</h2>
          {loading ? <p>Loading...</p> : <DataTable columns={columns} rows={rows} />}
        </section>
        <section className="panel form-panel">
          <h2>Create {config.title.slice(0, -1)}</h2>
          <form onSubmit={onSubmit}>
            {config.fields.map((field) => (
              <label key={field.name}>
                {field.label}
                {field.type === "select" ? (
                  <select
                    value={formState[field.name] ?? ""}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        [field.name]: event.target.value,
                      }))
                    }
                  >
                    <option value="">Select {field.label}</option>
                    {(field.options ?? []).map((opt) => (
                      <option key={opt} value={opt}>{formatLabel(opt)}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={field.type ?? "text"}
                    value={formState[field.name] ?? ""}
                    onChange={(event) =>
                      setFormState((current) => ({
                        ...current,
                        [field.name]: event.target.value,
                      }))
                    }
                  />
                )}
              </label>
            ))}
            <button type="submit">Create record</button>
          </form>
        </section>
      </div>
    </div>
  );
}
