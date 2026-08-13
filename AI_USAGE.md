# AI Usage

## Tools used

**Claude Code** (Anthropic, Sonnet 5) was used throughout, as a pair-programming assistant, for Part A, Part B, and the React client. It wrote the initial implementation of each piece; I directed the architecture and scope, reviewed every file, and ran the app myself to confirm it worked.

Decisions I made, not the AI: Kahn's algorithm over a recursive DFS for Part A (easier to explain in a live review); Express + MongoDB + a layered routes/controllers/services/models structure for Part B; building the API and its tests fully before starting the optional React UI, since the rubric gives it zero points; Tailwind CSS for styling once I'd confirmed it was the right fit.

No other AI tools were used.

## A suggestion I rejected

The first version of the "next task" logic (`part-b-task-queue-api/src/services/nextTask.js`) used a MongoDB aggregation pipeline to compute a priority weight and sort at the database level. I changed it to a plain `find()` plus an in-memory sort with a small comparator function, because the aggregation added complexity without an actual benefit - Mongo still can't index a value it's computing on the fly, so it does the same work either way, just harder to read. I kept the aggregation/indexing approach documented in the README as the honest answer for how this would scale if the pending queue got large.

## How I verified it

- Read and understood every function before keeping it - I can walk through the topological sort and the priority/due-date/created-at tiebreak logic line by line.
- Ran the test suites after each piece was built, not just at the end: 4 tests for Part A (`node --test`), 21 for Part B (Jest + Supertest), 13 for the React client (Vitest + React Testing Library). All pass.
- Traced the edge cases the brief specifically asks for - cycles, missing dependency ids, priority ties, tasks with no due date, an empty task queue - against the code myself, not just against the tests.
- Ran the full app for real: connected it to a MongoDB Atlas cluster I created, created and updated tasks through the actual UI in a browser, and confirmed the "next task" recommendation changed correctly as task priorities and statuses changed.

## Scope decisions

Three things I deliberately left out, and would do differently for production rather than an assessment:

- **Authentication.** Not asked for in the brief, and bolting it on late tends to produce worse security than not having it, so I left it out rather than rush it.
- **An indexed next-task query.** The in-memory sort over pending tasks is the right call at this scale (see the rejected-suggestion note above) - a `priority_rank` field with a compound index is the documented upgrade path if the queue ever grew large enough to need it.
- **Pager controls in the UI.** The API is paginated end to end; the client currently just requests one larger page since the task list is small. A "Load more" button is the obvious next step, not a gap in the API itself.
