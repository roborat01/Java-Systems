# Java Systems

A Java lesson app for frontend developers. Start by setting up Java, then learn the language, object-oriented programming, and unit testing through task-tracker examples.

See the [course record](COURSE-RECORD.md) for the current lesson inventory and advanced lesson backlog.

## Run the site locally

Use Node.js 22.12 or newer in the Node 22 release line, or Node.js 24 or newer.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. The lesson is available at `/lessons/running-java`.

To check the production build, run `npm run build` and then `npm run preview`.

## Run the Java examples

Install a JDK, version 21 or newer. Open a terminal in `src/lessons/examples` and run these commands.

```sh
javac HelloWorld.java
java HelloWorld
javac Greet.java
java Greet Maya
```

The programs print `Hello, Java!` and `Hello, Maya!`, respectively. The site imports these same source files for its code samples. The core Java and object-oriented lessons list the commands and expected output for each additional example.

## Run the task-model unit tests

Install [Apache Maven](https://maven.apache.org/install.html) and check that `mvn -version` reports Java 21 or newer. From the repository root, run:

```sh
cd examples/task-model
mvn test
```

The four tests check task completion, title normalization, and rejection of blank and missing titles. The Maven and JUnit lesson shows the project code and commands for running each test class independently.

## Run the React task tracker

Docker is optional for the local samples. The React mock, plain Java, in-memory Spring Boot, and Quarkus examples run without a database. The persistent tracker and booking lab can use either a local PostgreSQL installation, an existing PostgreSQL database, or Docker Compose. See `/lessons/local-development` for database setup and VS Code extensions.

The [standalone task tracker](examples/task-tracker/README.md) runs locally with mock data. Its [HTTP contract](examples/task-tracker/API.md) defines the requests and responses the plain Java and Spring Boot backends will share.

To use the tracker with the [plain Java API](examples/task-api/README.md), run the backend and switch the frontend to API mode. The lesson at `/lessons/react-and-plain-java` includes separate downloads, quick start instructions, and terminal examples. The lesson site builds the ZIPs from the current source when you run `npm run dev` or `npm run build`.

The [Spring Boot API](examples/task-api-spring/README.md) uses the same frontend configuration. Start either backend on port 8080 and run `node scripts/check-task-api.mjs` against a fresh instance to check the shared contract. The lesson at `/lessons/react-and-spring-boot` includes the Spring Boot download and walks through switching servers.

The [PostgreSQL API](examples/task-api-postgres/README.md) adds Flyway migrations and private accounts. The lesson at `/lessons/postgres-and-production` includes downloads and walks through JDBC, JPA, and debugging requests. The backend README covers a separate hosted tracker and API.

## Run the system design labs

The [booking lab](examples/booking-lab/README.md) demonstrates a database-enforced reservation, idempotent retries, and a background confirmation job. The [Quarkus comparison](examples/task-read-quarkus/README.md) reproduces the Spring Boot task list endpoint and measures local startup. Find both downloads in the lessons at `/lessons/booking-and-concurrency` and `/lessons/spring-boot-and-quarkus`.

## Run the inventory sample

The [Inventory README](examples/inventory/README.md) explains how to try the React mock app. The [Plain Java API](examples/inventory-api/README.md), [Spring Boot API](examples/inventory-api-spring/README.md), and [Quarkus API](examples/inventory-api-quarkus/README.md) connect the same UI to PostgreSQL and implement the [shared API contract](examples/inventory/API.md). Downloads are available in the inventory lessons.

## Deploy to Vercel

1. Commit and push the project to the remote repository.
2. Import the repository in Vercel. Use the repository root and the Vite framework preset. The build command is `npm run build` and the output directory is `dist`.
3. After deployment, open `/lessons/running-java` directly and refresh to verify that the deep link works.

The site needs no environment variables. See the [Vite on Vercel guide](https://vercel.com/docs/frameworks/frontend/vite) for deployment and routing details.

The [roadmap](PLAN.md) tracks the course phases and their completion criteria.
