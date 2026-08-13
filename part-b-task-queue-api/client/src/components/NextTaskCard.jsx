import { Target } from "lucide-react";
import { PRIORITY_STYLES } from "../constants";
import { formatDate } from "../utils/formatDate";

export default function NextTaskCard({ task }) {
  return (
    <div className="rounded-xl border border-zinc-900 bg-zinc-900 p-4 text-white">
      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-zinc-400 uppercase">
        <Target size={14} />
        Do next
      </div>

      {task ? (
        <>
          <p className="mt-2 text-base font-semibold">{task.title}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-zinc-300">
            <span
              className={`rounded-full px-2 py-0.5 font-medium capitalize ${PRIORITY_STYLES[task.priority]}`}
            >
              {task.priority}
            </span>
            {task.due_date && <span>Due {formatDate(task.due_date)}</span>}
          </div>
        </>
      ) : (
        <p className="mt-2 text-sm text-zinc-400">No pending tasks. You're clear.</p>
      )}
    </div>
  );
}
