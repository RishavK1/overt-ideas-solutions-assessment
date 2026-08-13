function getExecutionOrder(tasks) {
  const ids = new Set(tasks.map((t) => t.id));

  for (const task of tasks) {
    for (const dep of task.depends_on) {
      if (!ids.has(dep)) {
        throw new Error(`Task "${task.id}" depends on unknown task "${dep}"`);
      }
    }
  }

  const adjacency = new Map();
  const inDegree = new Map();

  for (const task of tasks) {
    inDegree.set(task.id, 0);
    adjacency.set(task.id, []);
  }

  for (const task of tasks) {
    for (const dep of task.depends_on) {
      adjacency.get(dep).push(task.id);
      inDegree.set(task.id, inDegree.get(task.id) + 1);
    }
  }

  const queue = [...inDegree.entries()]
    .filter(([, degree]) => degree === 0)
    .map(([id]) => id)
    .sort();

  const order = [];

  while (queue.length > 0) {
    const id = queue.shift();
    order.push(id);

    for (const dependent of adjacency.get(id)) {
      const remaining = inDegree.get(dependent) - 1;
      inDegree.set(dependent, remaining);
      if (remaining === 0) {
        queue.push(dependent);
      }
    }
  }

  if (order.length !== tasks.length) {
    const stuck = tasks.map((t) => t.id).filter((id) => !order.includes(id));
    throw new Error(`Circular dependency detected among: ${stuck.join(", ")}`);
  }

  return order;
}

module.exports = { getExecutionOrder };
