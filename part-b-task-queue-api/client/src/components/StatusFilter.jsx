const FILTERS = [
  { label: "All", value: "" },
  { label: "Pending", value: "pending" },
  { label: "In progress", value: "in_progress" },
  { label: "Completed", value: "completed" },
];

export default function StatusFilter({ value, onChange }) {
  return (
    <div className="flex gap-1 rounded-lg bg-zinc-100 p-1">
      {FILTERS.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => onChange(filter.value)}
          className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
            value === filter.value
              ? "bg-white text-zinc-900 shadow-sm"
              : "text-zinc-500 hover:text-zinc-900"
          }`}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
