# Compare Spring Boot and Quarkus

This lab implements the task tracker’s `GET /api/tasks` endpoint with Quarkus REST and Jackson. Use JDK 21, Maven, and Node.js. The Quarkus example starts with an empty list. A configuration property can seed a single read-only task for the comparison.

## Run Quarkus

```sh
mvn package
java -jar target/quarkus-app/quarkus-run.jar
```

Open [localhost:8089/api/tasks](http://localhost:8089/api/tasks) for the JSON array. To seed the comparison task, start the app with a JVM property before `-jar`.

```sh
java "-Dcomparison.task-title=Compare runtimes" -jar target/quarkus-app/quarkus-run.jar
```

Quarkus uses Jakarta REST’s `@Path`, `@GET`, and `@Produces`. Spring Boot’s Phase 5 version uses Spring MVC’s `@RestController` and `@GetMapping`. Both return records that Jackson serializes to the same fields. Compare `TaskResource.java` with `TaskController.java` in the Phase 5 Spring Boot download.

To see the results in React, set `VITE_TASK_DATA_SOURCE=read-only-api` and `VITE_TASK_API_BASE_URL=http://localhost:8089` in the React tracker's `.env.local` file, then restart its development server. The tracker displays the returned task list and completion status. Quarkus enables CORS for the local tracker development and preview origins. [Quarkus CORS configuration](https://quarkus.io/version/3.40/guides/security-cors)

## Measure startup and compare the JSON

Build the Phase 5 Spring Boot backend with `mvn package`. From this directory, run the following command. The default path assumes the Spring Boot project is in a sibling `task-api-spring` directory.

```sh
node compare-task-read.mjs ../task-api-spring/target/task-api-spring.jar
```

The script starts each packaged application three times on spare local ports. It measures elapsed time to the first successful GET. It then creates a task through Spring Boot and checks that the resulting GET matches the seeded Quarkus response.

On the development machine with JDK 21, the median was **3,067 ms** for the Spring Boot task API and **1,275 ms** for the Quarkus task reader. All six checks returned the same task JSON after setup.

Spring Boot launches one repackaged JAR. Quarkus launches `quarkus-run.jar` from the complete `target/quarkus-app` directory. Keep that directory together when moving the build. [Quarkus fast-jar packaging](https://quarkus.io/guides/maven-tooling#using-fast-jar)

The samples have different feature scope. Spring Boot implements the full Phase 5 task API. Quarkus implements the read route. The timing is a comparison of these two recorded workloads, so a framework decision for a real service needs equivalent business logic, dependencies, and deployment constraints.
