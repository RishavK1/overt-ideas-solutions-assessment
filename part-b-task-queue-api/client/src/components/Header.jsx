import { ListTodo } from "lucide-react";

export default function Header() {
  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-6 py-4">
        <ListTodo size={20} className="text-zinc-900" />
        <span className="text-sm font-semibold tracking-tight text-zinc-900">
          Task Queue
        </span>
      </div>
    </header>
  );
}
