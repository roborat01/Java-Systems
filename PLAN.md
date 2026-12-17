# Java Systems learning roadmap

Build on frontend experience to learn Java, backend development, and system design. Start with a Java lesson site on Vercel. Later, use one React task tracker to follow a request through two backend implementations and see what changes when you adopt Spring Boot.

At the end of each phase, remind the project owner to commit and push the changes so the repository records each milestone.

## Phase 1 · Publish the lesson app

- Build a static React, TypeScript, and Vite app with a topic index, lesson pages, and copyable Java code blocks. Keep lesson content in the repository so adding a topic follows a repeatable pattern.
- Give each topic multiple examples that build on each other. Show the expected output and include filenames and local run commands for runnable examples.
- Publish an initial lesson on installing the JDK and running Java. Use two small examples, one that prints a message and one that accepts a command-line argument.
- Deploy to Vercel. The first release consists of lessons and examples. Quizzes and exams are out of scope for this release.

**Complete when** a reader can open a lesson directly on the deployed site, copy both examples, and reproduce their output locally.

## Phase 2 · Learn core Java and object-oriented programming

- Cover types, strings, control flow, methods, arrays, collections, generics, and exceptions. Draw on TypeScript examples where the comparison helps explain Java behavior.
- Use task-tracker examples to teach classes, constructors, encapsulation, interfaces, composition, inheritance, polymorphism, immutability, and records.
- Introduce Maven and JUnit when the examples grow into a small project. Use unit tests to demonstrate behavior such as marking a task complete and rejecting invalid input.

**Complete when** a reader can compile and run the examples, explain how the task model protects its state, and run its unit tests.

## Phase 3 · Build the React task tracker with mock data

- Build a separate React app that lists tasks, adds a task, and marks it complete. Define the TypeScript data types and give all three actions a shared API client.
- Use mock responses to teach loading, empty, success, and error states. Define the HTTP contract before implementing either backend.
- Specify `GET /api/tasks`, `POST /api/tasks`, and `PATCH /api/tasks/{id}`. Document field names, request bodies, status codes, and validation errors. Use one configurable API base URL with a shared local default.

**Complete when** the frontend runs locally against mock data and the written contract describes all three actions and their failure cases.

## Phase 4 · Connect the plain Java backend

- Implement the contract with the JDK HTTP server, a JSON library, and in-memory storage. Walk through routing, JSON parsing and serialization, validation, and status codes so the reader can follow a request end to end.
- Connect the React app to the local API and use the browser’s network panel to trace a task from form submission to response.
- Publish separate downloads for the React frontend and plain Java backend through the lesson app. Each download includes its source, prerequisites, run commands, local URL, and a quick verification step.

**Complete when** a reader can start from the published downloads, run both projects locally, and list, add, and complete tasks from React.

## Phase 5 · Rebuild the backend in Spring Boot

- Implement the same task behavior with Spring MVC controllers, JSON mapping, validation, and constructor injection. Show the plain Java and Spring Boot request flows side by side.
- Keep the local API URL, routes, JSON, status codes, error responses, and in-memory behavior compatible. Publish a separate Spring Boot download with the same style of run instructions.
- Run the same HTTP checks against each version, including successful requests, invalid input, and a missing task ID.

**Complete when** a reader can stop the plain Java server, start Spring Boot, and repeat the same React workflow without changing frontend source or configuration.

## Phase 6 · Add persistence and production practices

- Extend the Spring Boot app with PostgreSQL. Write a small JDBC example, then implement the same operation with Spring Data JPA and inspect the generated SQL.
- Cover schema migrations, transactions, configuration, and integration tests. Introduce authentication and authorization when tasks become private to a user.
- Package the backend with Docker. Add CI, health checks, and structured logging, then deploy the backend and connect a hosted frontend to it.

**Complete when** the hosted app can save and retrieve tasks across backend restarts and the lesson shows how to diagnose a failed request.

## Phase 7 · Practice system design and evaluate newer tools

- Use a booking example to practice drawing system boundaries, choosing data models, and preventing two users from reserving the same slot. Start with a modular monolith and document how the modules interact.
- Use concrete cases to explore concurrent requests, retries, idempotency, and background jobs. Measure a scenario before and after introducing a cache, queue, or Java virtual threads.
- Rebuild one familiar endpoint in Quarkus or Micronaut and compare the code, build, and runtime behavior using the existing API contract. Discuss service boundaries using the booking workflow and the costs of splitting it.

**Complete when** a reader can explain the request flow, demonstrate how double-booking is prevented, and defend an architecture or framework decision using observed behavior.

## First implementation milestone

Deliver one complete lesson from local development through Vercel deployment. Verify the deployed lesson URL and run each code sample from its published instructions. Use that lesson as the template for the rest of the course.
