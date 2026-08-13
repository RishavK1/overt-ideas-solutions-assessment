export const PRIORITIES = ["low", "medium", "high", "critical"];
export const STATUSES = ["pending", "in_progress", "completed"];

export const PRIORITY_STYLES = {
  critical: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
  high: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20",
  medium: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
  low: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-500/20",
};

export const STATUS_LABELS = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

export const NEXT_STATUS = {
  pending: "in_progress",
  in_progress: "completed",
  completed: "pending",
};
