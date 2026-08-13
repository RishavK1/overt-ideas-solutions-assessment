import { useCallback, useEffect, useState } from "react";
import Header from "./components/Header";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import StatusFilter from "./components/StatusFilter";
import NextTaskCard from "./components/NextTaskCard";
import {
  listTasks,
  createTask,
  updateTaskStatus,
  deleteTask,
  getNextTask,
} from "./api/tasks";

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [nextTask, setNextTask] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      const [taskList, next] = await Promise.all([
        listTasks(statusFilter),
        getNextTask(),
      ]);
      setTasks(taskList);
      setNextTask(next);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  async function handleCreate(task) {
    await createTask(task);
    await loadTasks();
  }

  async function handleStatusChange(id, status) {
    try {
      await updateTaskStatus(id, status);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      await loadTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <Header />

      <main className="mx-auto max-w-5xl px-6 py-8">
        {error && (
          <p className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <div className="space-y-6">
            <NextTaskCard task={nextTask} />

            <div className="rounded-xl border border-zinc-200 bg-white p-4">
              <h2 className="mb-4 text-sm font-semibold text-zinc-900">New task</h2>
              <TaskForm onCreate={handleCreate} />
            </div>
          </div>

          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900">
                Tasks {!loading && `(${tasks.length})`}
              </h2>
              <StatusFilter value={statusFilter} onChange={setStatusFilter} />
            </div>

            {loading ? (
              <p className="py-10 text-center text-sm text-zinc-500">Loading...</p>
            ) : (
              <TaskList
                tasks={tasks}
                onStatusChange={handleStatusChange}
                onDelete={handleDelete}
              />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
