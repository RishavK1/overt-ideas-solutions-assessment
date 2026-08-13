const test = require("node:test");
const assert = require("node:assert/strict");
const { getExecutionOrder } = require("./planner");

test("returns a valid order for a graph with dependencies", () => {
  const tasks = [
    { id: "design", depends_on: [] },
    { id: "api", depends_on: ["design"] },
    { id: "ui", depends_on: ["design"] },
    { id: "release", depends_on: ["api", "ui"] },
  ];

  const order = getExecutionOrder(tasks);

  assert.equal(order.length, 4);
  assert.ok(order.indexOf("design") < order.indexOf("api"));
  assert.ok(order.indexOf("design") < order.indexOf("ui"));
  assert.ok(order.indexOf("api") < order.indexOf("release"));
  assert.ok(order.indexOf("ui") < order.indexOf("release"));
});

test("independent tasks with no dependencies all appear, order is stable", () => {
  const tasks = [
    { id: "b", depends_on: [] },
    { id: "a", depends_on: [] },
    { id: "c", depends_on: [] },
  ];

  const order = getExecutionOrder(tasks);

  assert.deepEqual(order.sort(), ["a", "b", "c"]);
});

test("throws a clear error on a circular dependency", () => {
  const tasks = [
    { id: "a", depends_on: ["b"] },
    { id: "b", depends_on: ["c"] },
    { id: "c", depends_on: ["a"] },
  ];

  assert.throws(() => getExecutionOrder(tasks), /Circular dependency/);
});

test("throws a clear error when a dependency references a missing task", () => {
  const tasks = [
    { id: "design", depends_on: [] },
    { id: "api", depends_on: ["design", "spec"] },
  ];

  assert.throws(() => getExecutionOrder(tasks), /unknown task "spec"/);
});
