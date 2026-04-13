const accentClassMap: Record<string, string> = {
  "#F07220": "stat-card--orange",
  "#3B7EC8": "stat-card--blue",
  "#D43680": "stat-card--pink",
  "#7B3EA0": "stat-card--purple",
};

export function StatCard({ label, value, note, accent }: { label: string; value: string | number; note: string; accent?: string }) {
  const accentClass = accent ? accentClassMap[accent] : "";
  return (
    <article className={`stat-card ${accentClass}`}>
      <span className="stat-card__label">{label}</span>
      <strong className="stat-card__value">{value}</strong>
      <small className="stat-card__note">{note}</small>
    </article>
  );
}

