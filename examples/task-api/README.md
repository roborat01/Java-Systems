# Plain Java task API

A local task tracker API built with the JDK HTTP server and Jackson. It stores tasks in memory and implements the contract shipped as `API.md` inside the download. In the course repository, the canonical contract is [examples/task-tracker/API.md](../task-tracker/API.md).

## Start the server

Install JDK 21 or newer and Apache Maven. Check that `java -version` and `mvn -version` both report Java 21 or newer. From this directory, run:

```sh
mvn package
java -jar target/task-api.jar
```

Maven puts the executable JAR in `target` and its dependencies in `target/lib`. Keep them together when running the app.

Open [localhost:8080/api/tasks](http://localhost:8080/api/tasks) in a browser. A freshly started server returns `[]`. Leave this terminal running while you use the frontend. Stop the server with Ctrl+C. Tasks reset when it restarts.

## Connect the React tracker

Open a separate terminal in the React download. Copy `.env.example` to `.env.local` and set `VITE_TASK_DATA_SOURCE=api`. Leave `VITE_TASK_API_BASE_URL=http://localhost:8080`. Run `npm ci`, then `npm run dev`, and open [localhost:5174](http://localhost:5174).

Add a task and mark it done. Open the browser’s Network panel to see the list request, the POST that adds the task, and the PATCH that completes it. Refresh the React page to confirm that tasks still come from the running Java process.

Run `mvn test` to exercise the HTTP contract without launching the packaged app.

The download also contains `check-task-api.mjs`, the same HTTP checker included with the Spring Boot backend. Start a fresh backend and run `node check-task-api.mjs` from the extracted download in a second terminal. The checks create two tasks, so restart the backend before running them again. In the course repository, the checker is at [scripts/check-task-api.mjs](../../scripts/check-task-api.mjs).
