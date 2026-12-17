import jdbc from '../../examples/task-api-postgres/src/main/java/dev/javasystems/taskspring/JdbcTaskDemo.java?raw';
import repository from '../../examples/task-api-postgres/src/main/java/dev/javasystems/taskspring/TaskRepository.java?raw';
import type { Lesson } from './types';

export const postgresAndProduction: Lesson = {
  slug: 'postgres-and-production',
  title: 'PostgreSQL and production',
  category: 'Backend development',
  description: 'Persist private tasks, compare JDBC with Spring Data JPA, and diagnose failed requests with logs and health checks.',
  examples: [
    {
      id: 'jdbc-task-list',
      title: 'Read a task list with JDBC',
      description: 'After you add and complete a task, run the JDBC example from the backend’s Compose directory. Replace learner with the username you configured. The query binds that username as a parameter and returns that account’s tasks.',
      files: [{ filename: 'JdbcTaskDemo.java', source: jdbc }],
      commands: 'docker compose exec api java -jar /app/app.jar --spring.main.web-application-type=none --spring.profiles.active=jdbc-demo --task.jdbc-demo.username=learner',
      output: '1 | Review Java | complete=true',
      note: 'The output shows the ID, title, and completion flag for each matching row. The ID and title depend on what you created.',
    },
    {
      id: 'jpa-task-list',
      title: 'Inspect the equivalent JPA query',
      description: 'Spring Data derives the query from findByOwnerOrderByIdDesc. Set TASK_SQL_LOG_LEVEL=DEBUG in the backend .env file, run docker compose up -d api, and reload the task list in React after signing in.',
      files: [{ filename: 'TaskRepository.java', source: repository }],
      commands: 'docker compose logs --tail=80 api',
      output: 'select … from tasks … where …owner_username=? order by …id desc',
      note: 'Look for the SELECT with the owner filter and descending ID order. Hibernate supplies the aliases. The service gets the owner from the verified token and runs the query in a read-only transaction. Restore TASK_SQL_LOG_LEVEL=WARN when finished.',
    },
  ],
};
