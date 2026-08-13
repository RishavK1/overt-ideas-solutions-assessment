# Task Planner Assessment

Two independent pieces, in one repo:

- `part-a-dependency-planner/` - a pure function that orders tasks by their dependencies.
- `part-b-task-queue-api/` - a REST API (Express + MongoDB) for managing and prioritising tasks, plus a React client in `part-b-task-queue-api/client/`.

Each has its own `package.json` and its own tests, so they're set up and run separately.

## Part A - Dependency Planner

### Setup

```
cd part-a-dependency-planner
npm install    # no dependencies to install right now, but keeps the workflow consistent
```

### Run the tests

```
npm test
```

Uses Node's built-in test runner (`node --test`), so there's no extra test framework dependency for a single pure function.

### How it works

`getExecutionOrder(tasks)` in `planner.js` runs Kahn's algorithm:

1. First pass: check every `depends_on` id actually exists among the given tasks. If not, throw with the specific missing id.
2. Build an adjacency list and an in-degree count per task.
3. Start a queue with every task that has zero unmet dependencies (sorted, so output is deterministic for tasks that are already unblocked).
4. Repeatedly pop a task, add it to the result, and decrement the in-degree of everything that depends on it. When a dependent's in-degree hits zero, it joins the queue.
5. If the result doesn't include every task at the end, whatever's left is part of a cycle - report those ids in the error.

**Complexity:** O(V + E) time and O(V + E) space, where V is the number of tasks and E is the total number of dependency edges. Every task and every edge is visited a constant number of times - once while building the graph, once while it moves through the queue.

### Tests

`planner.test.js` covers:
- a valid graph with real dependencies (the example from the brief)
- independent tasks with no dependencies at all
- a circular dependency
- a dependency that references a task id that doesn't exist

## Part B - Smart Task Queue API

### Setup

Requires a MongoDB instance reachable locally (e.g. `mongod` running on `127.0.0.1:27017`, or a free MongoDB Atlas connection string).

```
cd part-b-task-queue-api
npm install
cp .env.example .env
# edit .env if your MongoDB connection string isn't the local default
```

### Run

```
npm start        # node src/server.js
npm run dev       # same, with --watch for local development
```

Server listens on `PORT` from `.env` (default `3000`).

### Run the tests

```
npm test
```

Tests use `mongodb-memory-server`, which spins up a temporary in-memory MongoDB for the test run - no real database needed, and nothing touches your local data.

### API

Base path: `/api/tasks`

| Method | Path | Description |
|---|---|---|
| POST | `/api/tasks` | Create a task. Body: `title` (required), `priority`, `due_date`, `estimated_hours` (all optional). |
| GET | `/api/tasks` | List tasks, paginated. Optional `?status=pending\|in_progress\|completed`, `?page`, `?limit` (default 20, max 100). |
| GET | `/api/tasks/next` | Return the single recommended pending task (see rule below). |
| PATCH | `/api/tasks/:id/status` | Update a task's status. Body: `status`. |
| DELETE | `/api/tasks/:id` | Delete a task. |

Task fields: `title`, `priority` (`low`/`medium`/`high`/`critical`, default `medium`), `status` (`pending`/`in_progress`/`completed`, default `pending`), `due_date`, `estimated_hours`, `created_at` (set automatically).

Validation is done with Zod at the route boundary; invalid requests get a `400` with a `details` array naming the offending field. Not-found lookups return `404`. Unexpected errors fall through to a single error-handling middleware.

`GET /api/tasks` returns `{ data, pagination: { page, limit, total, totalPages } }` rather than a bare array, so a client can page through a large task list without loading it all at once: `Task.find(filter).skip((page - 1) * limit).limit(limit)` alongside a `countDocuments` for the total. `page` and `limit` are validated the same way as everything else - a bad value gets a `400`, not a silently-clamped default.

### The "next task" rule

Deterministic, three-level sort over pending tasks only:

1. **Priority**, highest first: critical > high > medium > low.
2. **Due date**, earliest first. Tasks with no due date sort after tasks that have one.
3. **Created at**, earliest first - the final tiebreak, so two equally-urgent tasks resolve to whichever was created first (FIFO).

This lives in `src/services/nextTask.js`, isolated from the controller so it can be tested and reasoned about on its own.

**Complexity and trade-off:** priority is stored as a string (`"critical"`, etc.), so MongoDB can't use an index to order by "critical, high, medium, low" directly. The current implementation pulls all pending tasks and sorts them in memory - O(n log n) time, O(n) space, where n is the number of pending tasks. That's a perfectly reasonable trade-off at the scale a small task tracker runs at.

If the pending queue grew large enough for that to matter, the fix would be to add a numeric `priority_rank` field on the document (set alongside `priority`) and a compound index `{ priority_rank: -1, due_date: 1, created_at: 1 }`. MongoDB could then return the top task directly from the index instead of loading and sorting the whole pending set in application memory.

### Architecture

```
src/
  routes/       Express route definitions - just wires paths to controller functions
  controllers/  HTTP layer - reads req, calls into the model/service, shapes the response
  services/     Business logic that doesn't belong to a single request (next-task ranking)
  models/       Mongoose schema and validation rules
  validators/   Zod schemas for request bodies
  middleware/   Cross-cutting concerns: body validation, centralized error handling
```

### Tests

`test/task.test.js` (Jest + Supertest) covers: creating a task and its validation failures, listing with and without a status filter (including an invalid filter value), updating status (including 404 and malformed-id cases), deleting (including 404), and the next-task rule across priority ties, due-date ties, created_at tiebreaks, an empty queue, and tasks that aren't pending.

## Frontend (client)

A small React UI in `part-b-task-queue-api/client/` for creating tasks, filtering by status, advancing a task's status, deleting a task, and seeing the recommended "next" task. Optional per the brief, built after Part A and the API were complete and tested.

Stack: Vite + React, Tailwind CSS v4 for styling, [lucide-react](https://lucide.dev/) for icons, Inter for typography.

### Setup and run

The backend must be running first (see above).

```
cd part-b-task-queue-api/client
npm install
npm run dev
```

Opens on `http://localhost:5173`. The Vite dev server proxies any `/api/*` request to `http://localhost:3000` (configured in `vite.config.js`), so the client talks to the API without needing CORS enabled on the backend.

### Tests

```
npm test
```

Vitest + React Testing Library. Covers the pieces with actual logic - form validation and submission (`TaskForm`), the empty vs. populated states of the next-task banner (`NextTaskCard`), the status filter's active-state and click behaviour (`StatusFilter`), and the date-formatting/overdue helpers (`formatDate.js`). Not exhaustive - the rubric doesn't score the frontend, so this covers the pieces most likely to have a real bug, not every component.

### Structure

```
client/src/
  api/tasks.js       fetch wrapper for the five task endpoints
  components/        one component per UI piece (form, list, card, filter, next-task banner)
  constants.js        priority/status labels and styles, kept in one place
  utils/formatDate.js  date formatting + overdue check
  App.jsx             owns task state, loads data, wires components together
```

No state management library - the whole app is a handful of `useState`/`useEffect` calls in `App.jsx`, which is all a single-page CRUD view needs.

The API paginates (`?page`/`?limit`), but the UI doesn't have pager controls yet - `api/tasks.js` just requests a single page with `limit=50`. Fine for a small task list; a "Load more" control would be the next step if that stopped being true.

## AI usage

See [AI_USAGE.md](./AI_USAGE.md).
