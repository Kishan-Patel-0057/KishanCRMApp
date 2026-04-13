// Converts camelCase or snake_case to Pascal Case words
// e.g. "firstName" → "First Name", "in_progress" → "In Progress", "dueDate" → "Due Date"
export function formatLabel(value: string): string {
  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")   // camelCase → words
    .replace(/_/g, " ")                      // snake_case → words
    .replace(/\b\w/g, (c) => c.toUpperCase()); // capitalize each word
}

// Only format enum-like values: single words or snake_case (not emails, names, URLs, IDs)
const ENUM_RE = /^[a-z][a-z_]*[a-z]$|^[a-z]+$/;

export function formatValue(value: string): string {
  if (ENUM_RE.test(value)) return formatLabel(value);
  return value;
}
