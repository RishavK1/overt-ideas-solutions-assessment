const BASE_URL = "/api/tasks";

async function request(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  const data = res.status === 204 ? null : await res.json();

  if (!res.ok) {
    const error = new Error(data?.error || "Something went wrong");
    error.status = res.status;
    error.details = data?.details;
    throw error;
  }

  return data;
}

export async function listTasks(status) {
  const params = new URLSearchParams({ limit: "50" });
  if (status) params.set("status", status);
  const { data } = await request(`?${params.toString()}`);
  return data;
}

export function createTask(task) {
  return request("", { method: "POST", body: JSON.stringify(task) });
}

export function updateTaskStatus(id, status) {
  return request(`/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export function deleteTask(id) {
  return request(`/${id}`, { method: "DELETE" });
}

export async function getNextTask() {
  try {
    return await request("/next");
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}
