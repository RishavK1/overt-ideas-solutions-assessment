const mongoose = require("mongoose");
const request = require("supertest");
const { MongoMemoryServer } = require("mongodb-memory-server");
const app = require("../src/app");
const Task = require("../src/models/task.model");

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});

afterEach(async () => {
  await Task.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

describe("POST /api/tasks", () => {
  it("creates a task with valid data", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Write tests", priority: "high" });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe("Write tests");
    expect(res.body.priority).toBe("high");
    expect(res.body.status).toBe("pending");
  });

  it("rejects a task with no title", async () => {
    const res = await request(app).post("/api/tasks").send({ priority: "high" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("rejects an invalid priority value", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .send({ title: "Bad priority", priority: "urgent" });

    expect(res.status).toBe(400);
  });
});

describe("GET /api/tasks", () => {
  it("lists all tasks", async () => {
    await Task.create([{ title: "One" }, { title: "Two" }]);

    const res = await request(app).get("/api/tasks");

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(2);
    expect(res.body.pagination.total).toBe(2);
  });

  it("filters tasks by status", async () => {
    await Task.create([
      { title: "Pending one", status: "pending" },
      { title: "Done one", status: "completed" },
    ]);

    const res = await request(app).get("/api/tasks?status=completed");

    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
    expect(res.body.data[0].title).toBe("Done one");
  });

  it("rejects an invalid status filter", async () => {
    const res = await request(app).get("/api/tasks?status=archived");

    expect(res.status).toBe(400);
  });
});

describe("GET /api/tasks pagination", () => {
  beforeEach(async () => {
    const titles = Array.from({ length: 5 }, (_, i) => ({ title: `Task ${i + 1}` }));
    await Task.create(titles);
  });

  it("defaults to page 1 with the default limit", async () => {
    const res = await request(app).get("/api/tasks");

    expect(res.status).toBe(200);
    expect(res.body.pagination).toEqual({ page: 1, limit: 20, total: 5, totalPages: 1 });
  });

  it("returns only `limit` results per page, with correct metadata", async () => {
    const res = await request(app).get("/api/tasks?limit=2&page=1");

    expect(res.body.data.length).toBe(2);
    expect(res.body.pagination).toEqual({ page: 1, limit: 2, total: 5, totalPages: 3 });
  });

  it("returns a different slice on the next page", async () => {
    const page1 = await request(app).get("/api/tasks?limit=2&page=1");
    const page2 = await request(app).get("/api/tasks?limit=2&page=2");

    const page1Ids = page1.body.data.map((t) => t._id);
    const page2Ids = page2.body.data.map((t) => t._id);

    expect(page2.body.data.length).toBe(2);
    expect(page1Ids).not.toEqual(expect.arrayContaining(page2Ids));
  });

  it("rejects a page value below 1", async () => {
    const res = await request(app).get("/api/tasks?page=0");
    expect(res.status).toBe(400);
  });

  it("rejects a limit above the maximum", async () => {
    const res = await request(app).get("/api/tasks?limit=500");
    expect(res.status).toBe(400);
  });
});

describe("PATCH /api/tasks/:id/status", () => {
  it("updates a task's status", async () => {
    const task = await Task.create({ title: "In progress soon" });

    const res = await request(app)
      .patch(`/api/tasks/${task._id}/status`)
      .send({ status: "in_progress" });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("in_progress");
  });

  it("returns 404 for a task that does not exist", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const res = await request(app)
      .patch(`/api/tasks/${missingId}/status`)
      .send({ status: "completed" });

    expect(res.status).toBe(404);
  });

  it("returns 400 for a malformed id", async () => {
    const res = await request(app)
      .patch("/api/tasks/not-a-valid-id/status")
      .send({ status: "completed" });

    expect(res.status).toBe(400);
  });
});

describe("DELETE /api/tasks/:id", () => {
  it("deletes an existing task", async () => {
    const task = await Task.create({ title: "Remove me" });

    const res = await request(app).delete(`/api/tasks/${task._id}`);

    expect(res.status).toBe(204);
    expect(await Task.findById(task._id)).toBeNull();
  });

  it("returns 404 when deleting a task that does not exist", async () => {
    const missingId = new mongoose.Types.ObjectId();

    const res = await request(app).delete(`/api/tasks/${missingId}`);

    expect(res.status).toBe(404);
  });
});

describe("GET /api/tasks/next", () => {
  it("returns 404 when there are no pending tasks", async () => {
    const res = await request(app).get("/api/tasks/next");
    expect(res.status).toBe(404);
  });

  it("picks the highest priority pending task first", async () => {
    await Task.create([
      { title: "Low priority", priority: "low" },
      { title: "Critical fix", priority: "critical" },
      { title: "Medium task", priority: "medium" },
    ]);

    const res = await request(app).get("/api/tasks/next");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Critical fix");
  });

  it("breaks priority ties using the earlier due date", async () => {
    await Task.create([
      { title: "Due later", priority: "high", due_date: "2026-09-01" },
      { title: "Due sooner", priority: "high", due_date: "2026-08-15" },
    ]);

    const res = await request(app).get("/api/tasks/next");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Due sooner");
  });

  it("falls back to the oldest created_at when priority and due date tie", async () => {
    const older = await Task.create({ title: "Created first", priority: "medium" });
    await new Promise((resolve) => setTimeout(resolve, 10));
    await Task.create({ title: "Created second", priority: "medium" });

    const res = await request(app).get("/api/tasks/next");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe(older.title);
  });

  it("ignores in_progress and completed tasks", async () => {
    await Task.create([
      { title: "Already done", priority: "critical", status: "completed" },
      { title: "Still pending", priority: "low", status: "pending" },
    ]);

    const res = await request(app).get("/api/tasks/next");

    expect(res.status).toBe(200);
    expect(res.body.title).toBe("Still pending");
  });
});
