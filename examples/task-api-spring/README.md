# Spring Boot task API

This backend serves the React task tracker with Spring MVC and Jackson. It implements the same API as the plain Java backend, including the routes, request and response JSON, status codes, and local browser origins. The download includes the shared contract in `API.md`.

## Run locally

Use JDK 21 or newer and Apache Maven. Check that `mvn -version` reports Java 21 or newer. Stop the plain Java backend if it is running, then run these commands from this directory:

```sh
mvn package
java -jar target/task-api-spring.jar
```

Open [localhost:8080/api/tasks](http://localhost:8080/api/tasks). A fresh Spring Boot process returns `[]`. The store is in memory, so tasks reset when you switch or restart backends.

Keep the React tracker in API mode at `http://localhost:8080`. Refresh [localhost:5174](http://localhost:5174), add a task, then mark it done. In the browser’s Network panel, compare the requests and responses with the plain Java version.

## Follow the server code

- `TaskApplication` starts Spring Boot and its embedded web server.
- `TaskController` maps requests with annotations and receives JSON through `@RequestBody`. Spring injects `TaskService` through the constructor, then serializes the returned task for the response.
- `TaskRequestChecks` checks the PATCH ID and content type before JSON binding. The controller checks the JSON field types and values, and `TaskErrorAdvice` returns the shared error format.
- `TaskService` stores immutable task records in memory. `TaskCorsFilter` applies the shared local origin and preflight rules.

## Run the shared contract checks

Start a fresh backend and, in a second terminal, run `node check-task-api.mjs` from the extracted backend download. The script exercises successful requests, validation errors, unknown IDs, and CORS. It leaves two sample tasks in the server. Restart it before running the same checks again.

In the course repository, the checker is at [scripts/check-task-api.mjs](../../scripts/check-task-api.mjs).
