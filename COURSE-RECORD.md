# Java Systems course record

This record follows the lesson catalog in the repository. It lists the material available here and the proposed order for future lessons. Lesson links point to the course site. Repository changes appear there after deployment.

The course starts with familiar frontend work, moves through Java and object-oriented design, and builds up to running and diagnosing a backend. The [original phase plan](PLAN.md) records the milestones that shaped the first release.

## Lessons available

For a first pass, work through Java Foundations and Object-Oriented Java, then try Backend Essentials alongside a sample app. The **Concepts to review** links in the app lessons point to the pieces you need. Use **Advanced Topics** after you can run the app and explain its request and database flow.

### Java Foundations

| Lesson | What it covers |
| --- | --- |
| [Running Java](https://java-systems-livid.vercel.app/lessons/running-java) | Install the JDK, compile with `javac`, run with `java`, and pass command-line arguments. |
| [Variables and types](https://java-systems-livid.vercel.app/lessons/variables-and-types) | Primitive values, strings, normalization, and equality. |
| [Conditionals and loops](https://java-systems-livid.vercel.app/lessons/conditionals-and-loops) | Branch on task status and repeat work with loops. |
| [Methods and scope](https://java-systems-livid.vercel.app/lessons/methods-and-scope) | Pass parameters, return values, and control where variables are visible. |
| [Arrays and collections](https://java-systems-livid.vercel.app/lessons/arrays-and-collections) | Store ordered values, use typed collections, and look up tasks by key. |
| [Exceptions and validation](https://java-systems-livid.vercel.app/lessons/exceptions-and-validation) | Handle invalid input and enforce a method’s constraints. |
| [Packages, imports, and access](https://java-systems-livid.vercel.app/lessons/packages-and-access) | Compile classes in two packages, use imports, and see what package-private access allows. |
| [Debugging Java in VS Code](https://java-systems-livid.vercel.app/lessons/debugging-java) | Set a breakpoint, inspect variables, read a stack trace, and follow an inventory request. |
| [Null, Optional, and missing values](https://java-systems-livid.vercel.app/lessons/optional-and-missing-values) | Handle an absent result and distinguish missing data from zero stock. |
| [Generics, lambdas, and streams](https://java-systems-livid.vercel.app/lessons/generics-lambdas-and-streams) | Write a typed helper and follow an inventory stream through filtering, sorting, and aggregation. |
| [Java annotations](https://java-systems-livid.vercel.app/lessons/java-annotations) | Compiler checks with `@Override`, custom annotations, targets, retention, and reading metadata with reflection. |

### Object-Oriented Java

| Lesson | What it covers |
| --- | --- |
| [Classes and objects](https://java-systems-livid.vercel.app/lessons/classes-and-objects) | Constructors, encapsulation, and operations that control changes to an object. |
| [Interfaces and inheritance](https://java-systems-livid.vercel.app/lessons/interfaces-and-inheritance) | Polymorphism, shared interfaces, and delegation through composition. |
| [Records and immutability](https://java-systems-livid.vercel.app/lessons/records-and-immutability) | Value-like records, response objects, and protecting collections from outside changes. |
| [Equality, hashing, and collections](https://java-systems-livid.vercel.app/lessons/equality-and-hashing) | Compare object references and values, and choose stable keys for maps and sets. |

### Design Patterns

The course covers the 23 classic object-oriented patterns, plus Simple factory and patterns used in the sample backends. Each classic pattern page includes a runnable Java example, trade-offs, and a variation to try.

- **Start here.** [Design Pattern Examples](https://java-systems-livid.vercel.app/lessons/patterns-across-languages) compares Simple factory, Adapter, and Strategy side by side in Java and TypeScript.
- **Creational.** [Simple factory](https://java-systems-livid.vercel.app/lessons/factory-pattern), [Factory Method](https://java-systems-livid.vercel.app/lessons/factory-method), [Abstract Factory](https://java-systems-livid.vercel.app/lessons/abstract-factory), [Builder](https://java-systems-livid.vercel.app/lessons/builder), [Prototype](https://java-systems-livid.vercel.app/lessons/prototype), and [Singleton](https://java-systems-livid.vercel.app/lessons/singleton).
- **Structural.** [Adapter](https://java-systems-livid.vercel.app/lessons/adapter), [Bridge](https://java-systems-livid.vercel.app/lessons/bridge), [Composite](https://java-systems-livid.vercel.app/lessons/composite), [Decorator](https://java-systems-livid.vercel.app/lessons/decorator), [Facade](https://java-systems-livid.vercel.app/lessons/facade), [Flyweight](https://java-systems-livid.vercel.app/lessons/flyweight), and [Proxy](https://java-systems-livid.vercel.app/lessons/proxy).
- **Behavioral.** [Chain of Responsibility](https://java-systems-livid.vercel.app/lessons/chain-of-responsibility), [Command](https://java-systems-livid.vercel.app/lessons/command), [Interpreter](https://java-systems-livid.vercel.app/lessons/interpreter), [State](https://java-systems-livid.vercel.app/lessons/state), [Strategy](https://java-systems-livid.vercel.app/lessons/strategy), [Template Method](https://java-systems-livid.vercel.app/lessons/template-method), [Iterator](https://java-systems-livid.vercel.app/lessons/iterator), [Mediator](https://java-systems-livid.vercel.app/lessons/mediator), [Memento](https://java-systems-livid.vercel.app/lessons/memento), [Observer](https://java-systems-livid.vercel.app/lessons/observer), and [Visitor](https://java-systems-livid.vercel.app/lessons/visitor).
- **Backend patterns.** [Dependency injection](https://java-systems-livid.vercel.app/lessons/dependency-injection) shows constructor injection in plain Java and connects it to Spring and Quarkus. [Patterns in Java backends](https://java-systems-livid.vercel.app/lessons/backend-patterns) introduces Repository and DTOs and points to the MVC and Transactional Outbox examples.

### Backend Essentials

| Lesson | What it covers |
| --- | --- |
| [Maven and JUnit](https://java-systems-livid.vercel.app/lessons/maven-and-junit) | Maven project layout and tests for task completion and validation. |
| [Libraries and dependencies](https://java-systems-livid.vercel.app/lessons/libraries-and-dependencies) | Reading a POM, scopes, direct and transitive dependencies, `dependency:tree`, Spring Boot starters, and Quarkus BOMs. |
| [Local Java and PostgreSQL setup](https://java-systems-livid.vercel.app/lessons/local-development) | Check JDK and Maven, create a database and role, and connect from VS Code, pgAdmin, or `psql`. Docker Compose is an alternative for the database-backed projects. |
| [HTTP and API contracts](https://java-systems-livid.vercel.app/lessons/http-and-api-contracts) | Request methods, JSON, status codes, and the frontend–backend contract. |
| [Database relationships and JPA mapping](https://java-systems-livid.vercel.app/lessons/database-relationships-and-jpa) | Model cardinality with foreign keys, unique constraints, and join tables, then trace the inventory session’s JPA relationship. |
| [SQL joins for Java developers](https://java-systems-livid.vercel.app/lessons/sql-joins) | Compare inner and left joins, retain accounts with zero sessions, and place filters correctly. |

### Sample Apps and Framework Comparisons

| Lesson or project | What it covers | Local guide |
| --- | --- | --- |
| React task tracker | Mock data, API client selection, and loading, success, empty, and error states. | [React tracker README](examples/task-tracker/README.md) |
| [React and plain Java](https://java-systems-livid.vercel.app/lessons/react-and-plain-java) | JDK HTTP server, Jackson, validation, and an in-memory task store. | [Plain Java API README](examples/task-api/README.md) |
| [React and Spring Boot](https://java-systems-livid.vercel.app/lessons/react-and-spring-boot) | Spring MVC, service injection, and the same task contract on an in-memory backend. | [Spring Boot API README](examples/task-api-spring/README.md) |
| [React and Quarkus](https://java-systems-livid.vercel.app/lessons/react-and-quarkus) | A read-only task endpoint, CDI, and cross-origin frontend access. | [Quarkus task reader README](examples/task-read-quarkus/README.md) |
| [PostgreSQL and production](https://java-systems-livid.vercel.app/lessons/postgres-and-production) | Persistence, private accounts, JWT sign-in, Flyway, JDBC versus JPA, health checks, and request logs. | [PostgreSQL API README](examples/task-api-postgres/README.md) |
| [Booking and concurrency](https://java-systems-livid.vercel.app/lessons/booking-and-concurrency) | Modular-monolith boundaries, booking races, idempotency, confirmation jobs, and a virtual-thread experiment. | [Booking lab README](examples/booking-lab/README.md) |
| [Spring Boot and Quarkus](https://java-systems-livid.vercel.app/lessons/spring-boot-and-quarkus) | Compare the same read-only contract, packaging, and local startup. | [Comparison instructions](examples/task-read-quarkus/README.md) |
| [Inventory with React and mock data](https://java-systems-livid.vercel.app/lessons/inventory-with-mock-data) | Dashboard, shared products, profile and product images, and admin user management. | [Inventory README](examples/inventory/README.md) |
| [Inventory with React and plain Java](https://java-systems-livid.vercel.app/lessons/inventory-and-plain-java) | JDK HTTP server, PostgreSQL, server-side sessions, admin permissions, and local image storage. | [Inventory API README](examples/inventory-api/README.md) |
| [Inventory with React and Spring Boot](https://java-systems-livid.vercel.app/lessons/inventory-and-spring-boot) | Spring MVC, a Spring Security filter chain, Spring Data JPA, and switching backends with the same database and images. | [Spring Boot inventory guide](examples/inventory-api-spring/README.md) |
| [Inventory with React and Quarkus](https://java-systems-livid.vercel.app/lessons/inventory-and-quarkus) | Quarkus REST, a cookie identity provider, Panache repositories, and switching from Spring Boot with the same API and data. | [Quarkus inventory guide](examples/inventory-api-quarkus/README.md) |

The lesson app provides ZIP downloads and local run instructions for the sample projects. The React mock, plain Java, in-memory Spring Boot, and Quarkus samples can run without a database. The persistent tracker and booking lab can use local PostgreSQL, an existing PostgreSQL server, or Docker Compose.

### Advanced Topics

| Section | Lesson | What it covers |
| --- | --- | --- |
| Persistence and performance | [JPA fetching and the N+1 query problem](https://java-systems-livid.vercel.app/lessons/jpa-fetching-and-n-plus-one) | Count queries in a simulated N+1 SQL lab, then compare a fetch join with a summary projection. |
| Persistence and performance | [JPA lifecycle, cascades, and locking](https://java-systems-livid.vercel.app/lessons/jpa-lifecycle-cascades-and-locking) | Managed entities and transaction boundaries, database and ORM cascades, and optimistic version checks. |
| Concurrency and reliability | [Transactions and concurrency](https://java-systems-livid.vercel.app/lessons/transactions-and-concurrency) | Atomic updates and database constraints that protect a reservation under concurrent requests. |
| Concurrency and reliability | [Retries and background jobs](https://java-systems-livid.vercel.app/lessons/retries-and-background-jobs) | Idempotent retries and deferring confirmation work with a transactional outbox. |

## Planned lessons

### Inventory sample app phases

| Phase | Status | Practical outcome |
| --- | --- | --- |
| 1. React and mock data | Available | Try the user and admin workflows locally and read the [shared API contract](examples/inventory/API.md). |
| 2. Plain Java backend | Available | Run the same UI against the JDK HTTP server, JDBC, PostgreSQL, and local image storage. |
| 3. Spring Boot backend | Available | Run the same React UI against Spring MVC, Spring Security, and Spring Data JPA. |
| 4. Quarkus backend | Available | Run the same React UI against Quarkus REST, CDI, Quarkus Security, and Panache. |

**Inventory sample series complete.** The same React frontend runs with mock data or any of the three Java backends. The [shared checker](examples/inventory-api/check-inventory.mjs) lets readers verify each backend against the same behavior.

### Additional practice

| Planned lesson | Current coverage | Practice to add |
| --- | --- | --- |
| **Money and time in Java** | Sample apps use quantities and timestamps. | Add an inventory value report with BigDecimal and show how to represent an instant separately from a business date or local display time. |

### 1. Build and verify a service

| Lesson | Practical outcome |
| --- | --- |
| **OpenAPI and evolving an HTTP contract** | Describe the task API, generate TypeScript types, and ship a compatible response change without breaking the React tracker. |
| **Spring Boot integration testing** | Add API tests for validation, ownership, and persistence. Show a Docker-free PostgreSQL test setup and an optional Testcontainers workflow. |
| **PostgreSQL query plans and indexing** | Seed a larger task list, compare `EXPLAIN ANALYZE` before and after an index, and implement stable pagination. |
| **OAuth 2.0, OpenID Connect, and service authorization** | Connect a local identity provider to the tracker, validate tokens in Spring Security, and verify access by account and role. |

### 2. Operate a backend

| Lesson | Practical outcome |
| --- | --- |
| **Observability with OpenTelemetry** | Follow a request through logs, metrics, and a trace. Reproduce a slow database call and identify where the time was spent. |
| **Load testing and JVM profiling** | Record latency, throughput, and errors under a repeatable workload. Use Java Flight Recorder to investigate a bottleneck before comparing platform and virtual threads. |
| **CI/CD and safe database changes** | Build and test an artifact in CI, deploy it to a staging environment, and practice recovery from a failed application release and a forward database migration. |
| **Production configuration and incident response** | Set service configuration per environment, define health and readiness checks, and use a short runbook to diagnose a failed deployment. |

### 3. Evolve the system under load

| Lesson | Practical outcome |
| --- | --- |
| **Caching with Redis** | Cache booking availability reads, compare latency and staleness, and verify that the database still owns the reservation decision. |
| **Messaging and the transactional outbox** | Move confirmations from database polling to one message broker. Demonstrate duplicate delivery, idempotent consumers, and replay after a failure. |
| **Modular boundaries and service extraction** | Add architecture checks to the booking lab. Compare keeping the confirmation worker in the monolith with extracting it as a separately deployed process. |
| **Modern Java and runtime choices** | Compare a Java version upgrade or a Quarkus native build with the existing JVM deployment using startup, memory, and maintainability measurements. |

**Suggested next lesson:** OpenAPI and evolving an HTTP contract. It builds directly on the React tracker and existing task API while setting up the integration testing lessons.

## Keep this record current

Use the [lesson catalog](src/lessons/catalog.ts) to check titles, routes, and sidebar placement. When a planned lesson ships, move it into **Lessons available** and link its app page and sample README where relevant. Carry forward the outstanding work if a lesson is only partially covered.

Keep using runnable code, expected output, and local run instructions as the primary learning format. When a new lab uses containers, record the Docker-free setup where one is available. Quizzes and exams remain outside the current course format.
