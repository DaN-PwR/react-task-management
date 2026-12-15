// Small date helpers. Dates are stored as "YYYY-MM-DD" strings.

export function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const todayISO = () => toISO(new Date());

export function addDays(offset, from = new Date()) {
  const d = new Date(from);
  d.setDate(d.getDate() + offset);
  return toISO(d);
}

export const parseISO = (iso) => new Date(iso + "T00:00");

export const formatShort = (iso) =>
  parseISO(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });

// "Today", "Tomorrow", "Yesterday" or "Dec 14"
export function relativeLabel(iso) {
  const diff = Math.round((parseISO(iso) - parseISO(todayISO())) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return formatShort(iso);
}

export const isOverdue = (task) => task.status !== "done" && task.due < todayISO();
export const isDueToday = (task) => task.due === todayISO();

export function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}
