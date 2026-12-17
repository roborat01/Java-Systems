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

When a backend implementing the [API contract](API.md) is running, copy `.env.example` to `.env.local` and set `VITE_TASK_DATA_SOURCE=api`. The default API address is `http://localhost:8080`. Set `VITE_TASK_API_BASE_URL` if you run it elsewhere, then restart the dev server or rebuild the app. The URL is public frontend configuration. [Vite environment and mode guide](https://vite.dev/guide/env-and-mode)
