import { useState } from "react";
import { Plus } from "lucide-react";
import { PRIORITIES } from "../constants";

const EMPTY_FORM = {
  title: "",
  priority: "medium",
  due_date: "",
  estimated_hours: "",
};

export default function TaskForm({ onCreate }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);

    try {
      await onCreate({
        title: form.title,
        priority: form.priority,
        due_date: form.due_date || undefined,
        estimated_hours: form.estimated_hours
          ? Number(form.estimated_hours)
          : undefined,
      });
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err.details) {
        const fieldErrors = {};
        for (const detail of err.details) fieldErrors[detail.field] = detail.message;
        setErrors(fieldErrors);
      } else {
        setErrors({ form: err.message });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="title" className="mb-1 block text-sm font-medium text-zinc-700">
          Title
        </label>
        <input
          id="title"
          type="text"
          value={form.title}
          onChange={(e) => updateField("title", e.target.value)}
          placeholder="Write the release notes"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
        />
        {errors.title && <p className="mt-1 text-sm text-red-600">{errors.title}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="priority" className="mb-1 block text-sm font-medium text-zinc-700">
            Priority
          </label>
          <select
            id="priority"
            value={form.priority}
            onChange={(e) => updateField("priority", e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
          >
            {PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {priority[0].toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="due_date" className="mb-1 block text-sm font-medium text-zinc-700">
            Due date
          </label>
          <input
            id="due_date"
            type="date"
            value={form.due_date}
            onChange={(e) => updateField("due_date", e.target.value)}
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="estimated_hours"
          className="mb-1 block text-sm font-medium text-zinc-700"
        >
          Estimated hours
        </label>
        <input
          id="estimated_hours"
          type="number"
          min="0"
          step="0.5"
          value={form.estimated_hours}
          onChange={(e) => updateField("estimated_hours", e.target.value)}
          placeholder="Optional"
          className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900"
        />
        {errors.estimated_hours && (
          <p className="mt-1 text-sm text-red-600">{errors.estimated_hours}</p>
        )}
      </div>

      {errors.form && <p className="text-sm text-red-600">{errors.form}</p>}

      <button
        type="submit"
        disabled={submitting || !form.title.trim()}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:cursor-not-allowed disabled:bg-zinc-300"
      >
        <Plus size={16} />
        Add task
      </button>
    </form>
  );
}
