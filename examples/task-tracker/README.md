# Task tracker frontend

A standalone React and TypeScript app for the Java Systems course. It lists tasks, adds a task, and marks a task complete. The mock and HTTP clients expose the same three methods, so the React components can use either data source.

## Run locally

Use Node.js 22.12 or newer in the Node 22 release line, or Node.js 24 or newer. Run these commands from this directory.

```sh
npm ci
npm run dev
```

Open [localhost:5174](http://localhost:5174). For a production build, run `npm run build` and `npm run preview`, then open [localhost:4174](http://localhost:4174).

## Try the mock responses

- **Sample tasks** starts with two open tasks and one completed task. Add a task and mark it done to see the task list and counts update.
- **Empty list** starts with zero tasks. Add the first task to see the empty state give way to a list.
- **Load error** fails the first list request. Select **Try again** to recover. Each mock request has a short delay so you can see the loading state.

Mock tasks live in memory. Reloading or switching scenarios resets the data.

## Connect a Java backend

Start either the plain Java or the Spring Boot backend in its own terminal by following the README in that backend’s download. Open [localhost:8080/api/tasks](http://localhost:8080/api/tasks) to check that it responds. Run one backend at a time because both use port 8080.

In the React project, copy `.env.example` to `.env.local` and set:

```dotenv
VITE_TASK_DATA_SOURCE=api
VITE_TASK_API_BASE_URL=http://localhost:8080
```

Restart the dev server or rebuild the app so it picks up the settings. The header should say **Java API**. Add and complete a task, then refresh to confirm the running backend still has it. The URL is public frontend configuration. [Vite environment and mode guide](https://vite.dev/guide/env-and-mode)

Both Java implementations use the same [API contract](API.md).

## Read tasks from Quarkus

Start the [Quarkus task reader](../task-read-quarkus/README.md) and configure this tracker with `VITE_TASK_DATA_SOURCE=read-only-api` and `VITE_TASK_API_BASE_URL=http://localhost:8089`. Restart the dev server and open the tracker. This mode displays the task list and status from the shared GET endpoint. The Quarkus download includes the command to provide a sample title.

## Sign in to the PostgreSQL backend

For the Phase 6 backend, set `VITE_TASK_DATA_SOURCE=account-api` and point `VITE_TASK_API_BASE_URL` to that backend. Restart or rebuild the tracker, then sign in with the account provisioned on the server. The access token is kept in memory, so reloading the page requires a fresh sign-in. Tasks belong to your account and stay in PostgreSQL across backend restarts.
