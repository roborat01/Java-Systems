import jdbc from '../../examples/task-api-postgres/src/main/java/dev/javasystems/taskspring/JdbcTaskDemo.java?raw';
import repository from '../../examples/task-api-postgres/src/main/java/dev/javasystems/taskspring/TaskRepository.java?raw';
import type { Lesson } from './types';

export const postgresAndProduction: Lesson = {
  slug: 'postgres-and-production',
  title: 'PostgreSQL and production',
  category: 'Backend development',
  description: 'Persist private tasks, compare JDBC with Spring Data JPA, and diagnose failed requests with logs and health checks.',
  review: [
    { slug: 'jpa-fetching-and-n-plus-one', section: 'choose-a-fetch-plan', concept: 'Optional follow-up on JPA fetching', explanation: 'After studying the JPA query here, learn how to recognize N+1 queries when loading relationships.' },
    { slug: 'database-relationships-and-jpa', section: 'choose-cardinality', concept: 'Database relationships and cardinality', explanation: 'Practice choosing foreign keys and mapping relationships before working with larger JPA models.' },
    { slug: 'libraries-and-dependencies', section: 'spring-managed-versions', concept: 'Managed versions and runtime scope', explanation: 'The Spring Boot parent manages the PostgreSQL driver version. Maven includes the driver at runtime.' },
    { slug: 'local-development', section: 'native-postgres', concept: 'Local PostgreSQL setup', explanation: 'Connect to a local or existing PostgreSQL server and verify the role that Flyway will use to create tables.' },
    { slug: 'interfaces-and-inheritance', section: 'compose-notifier', concept: 'OOP and interfaces', explanation: 'TaskService depends on the TaskRepository interface. Spring Data provides its implementation.' },
    { slug: 'backend-patterns', section: 'repository', concept: 'Repository', explanation: 'TaskRepository gives the service owner-scoped queries without exposing JDBC details.' },
    { slug: 'backend-patterns', section: 'dto', concept: 'Data Transfer Object (DTO)', explanation: 'The API turns each stored TaskEntity into a Task response record before serializing it.' },
    { slug: 'classes-and-objects', section: 'task-lifecycle', concept: 'Encapsulation', explanation: 'TaskEntity exposes markComplete() as the operation that changes its private completion state.' },
    { slug: 'singleton', section: 'singleton-scope', concept: 'Shared Spring beans', explanation: 'Spring injects the repository into a singleton-scoped service. Request-specific task state lives in PostgreSQL.' },
    { slug: 'factory-pattern', section: 'simple-factory', concept: 'Client factories', explanation: 'React creates the HTTP client with createHttpClient and supplies the signed-in account’s token for requests.' },
    { slug: 'transactions-and-concurrency', section: 'database-transaction', concept: 'Transactions', explanation: 'The service puts the lookup and completion update inside a write transaction scoped to the signed-in user.' },
  ],
  examples: [
    {
      id: 'jdbc-task-list',
      title: 'Read a task list with JDBC',
      description: 'After you add and complete a task, stop the local API and run the JDBC example in the same terminal. Replace learner with the username you configured. For Compose, use the equivalent command in the backend README.',
      files: [{ filename: 'JdbcTaskDemo.java', source: jdbc }],
      commands: 'java -jar target/task-api-postgres.jar --spring.main.web-application-type=none --spring.profiles.active=jdbc-demo --task.jdbc-demo.username=learner',
      output: '1 | Review Java | complete=true',
      note: 'The output shows the ID, title, and completion flag for each matching row. The ID and title depend on what you created.',
    },
    {
      id: 'jpa-task-list',
      title: 'Inspect the equivalent JPA query',
      description: 'Spring Data derives the query from findByOwnerOrderByIdDesc. Start the local API with SQL logging enabled, sign back in, and reload the task list. For Compose, follow the SQL logging steps in the backend README.',
      files: [{ filename: 'TaskRepository.java', source: repository }],
      commands: 'java -jar target/task-api-postgres.jar "--logging.level.org.hibernate.SQL=DEBUG"',
      output: 'select … from tasks … where …owner_username=? order by …id desc',
      note: 'Look for the SELECT with the owner filter and descending ID order in the API log. Hibernate supplies the aliases. The service gets the owner from the verified token and runs the query in a read-only transaction. Restart with the usual command when finished.',
    },
  ],
};
