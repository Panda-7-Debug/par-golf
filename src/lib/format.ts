const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function formatDate(iso: string): string {
  // Accepts ISO date (YYYY-MM-DD) or already-formatted "Mon DD, YYYY"
  if (!iso) return "";
  if (iso.includes(",")) return iso;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS_SHORT[m - 1]} ${d}, ${y}`;
}

export function formatDayDate(date: Date): string {
  const day = DAYS[date.getDay()];
  const month = MONTHS_SHORT[date.getMonth()];
  return `${day} · ${month} ${date.getDate()}`;
}

export function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export function parseDate(s: string): Date {
  if (s.includes(",")) {
    // "May 26, 2026"
    return new Date(s);
  }
  return new Date(s);
}

export function monthGroup(s: string): string {
  // "May 26, 2026" → "May 2026"
  const d = parseDate(s);
  if (Number.isNaN(d.getTime())) return s;
  return `${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}
