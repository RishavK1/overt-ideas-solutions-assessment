import { Trash2, CalendarDays, Clock3 } from "lucide-react";
import { PRIORITY_STYLES, STATUS_LABELS, NEXT_STATUS } from "../constants";
import { formatDate, isOverdue } from "../utils/formatDate";

export default function TaskCard({ task, onStatusChange, onDelete }) {
  const overdue = isOverdue(task.due_date, task.status);
  const nextStatus = NEXT_STATUS[task.status];

  return (
    <li className="flex items-start justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${PRIORITY_STYLES[task.priority]}`}
          >
            {task.priority}
          </span>
          <span className="text-xs text-zinc-500">{STATUS_LABELS[task.status]}</span>
        </div>

        <p
          className={`mt-1.5 text-sm font-medium text-zinc-900 ${
            task.status === "completed" ? "text-zinc-400 line-through" : ""
          }`}
        >
          {task.title}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
          {task.due_date && (
            <span
              className={`flex items-center gap-1 ${overdue ? "font-medium text-red-600" : ""}`}
            >
              <CalendarDays size={13} />
              {formatDate(task.due_date)}
            </span>
          )}
          {task.estimated_hours != null && (
            <span className="flex items-center gap-1">
              <Clock3 size={13} />
              {task.estimated_hours}h
            </span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onStatusChange(task._id, nextStatus)}
          className="rounded-lg border border-zinc-200 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-zinc-700 transition-colors hover:bg-zinc-50"
        >
          Mark {STATUS_LABELS[nextStatus].toLowerCase()}
        </button>
        <button
          type="button"
          onClick={() => onDelete(task._id)}
          aria-label="Delete task"
          className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  );
}
