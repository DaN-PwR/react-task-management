export const CATEGORIES = [
  { key: "Work", color: "#6366f1" },
  { key: "Study", color: "#f59e0b" },
  { key: "Personal", color: "#10b981" },
  { key: "Other", color: "#94a3b8" },
];

export const categoryColor = (key) =>
  CATEGORIES.find((c) => c.key === key)?.color ?? "#94a3b8";

export const PRIORITIES = ["High", "Medium", "Low"];

export const STATUSES = [
  { key: "todo", label: "To do" },
  { key: "inprogress", label: "In progress" },
  { key: "done", label: "Done" },
];

export const statusLabel = (key) => STATUSES.find((s) => s.key === key)?.label ?? key;

export const SORTS = [
  { key: "due", label: "Due date" },
  { key: "priority", label: "Priority" },
  { key: "newest", label: "Newest" },
];
