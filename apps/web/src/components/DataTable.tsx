import { formatDate } from "../lib/formatDate.js";
import { formatLabel, formatValue } from "../lib/formatLabel.js";

export function DataTable({
  columns,
  rows,
}: {
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
}) {
  const display = (value: string | number | null) => {
    if (value === null || value === undefined) return "-";
    if (typeof value === "string") {
      const dated = formatDate(value);
      if (dated !== value) return dated; // it was a date, already formatted
      return formatValue(value);
    }
    return String(value);
  };

  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{formatLabel(column)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((column) => (
                <td key={column}>{display(row[column] ?? null)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

