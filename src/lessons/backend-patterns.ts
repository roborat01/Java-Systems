import taskRepository from './examples/patterns/TaskRepositoryExample.java?raw';
import taskResponseDto from './examples/patterns/TaskResponseDto.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

export const backendPatterns: Lesson = {
  slug: 'backend-patterns',
  title: 'Patterns in Java backends',
  category: 'Design patterns',
  description: 'Use patterns beyond the classic object-oriented catalog to separate business logic, persistence, and HTTP responses.',
  review: [
    { slug: 'react-and-spring-boot', section: 'spring-controller', concept: 'Spring MVC and controllers', explanation: 'Follow request mapping, validation, and the service call through a Spring MVC controller that returns JSON to React.' },
    { slug: 'postgres-and-production', section: 'jpa-task-list', concept: 'Repository in Spring Data JPA', explanation: 'TaskService calls TaskRepository, and Spring Data implements the interface against PostgreSQL.' },
    { slug: 'retries-and-background-jobs', section: 'transactional-outbox', concept: 'Transactional Outbox', explanation: 'The booking lab stores the reservation and the pending confirmation in the same database transaction.' },
  ],
  examples: [
    javaExample(
      'repository', 'Repository',
      'TaskService reads from the Tasks interface. InMemoryTasks implements that interface with a map. A database implementation could provide the same operations.',
      { filename: 'TaskRepositoryExample.java', source: taskRepository },
      'Review Java\nTask not found',
      'Give the repository methods that express what the service needs. In the persistent tracker, for example, a task lookup includes the signed-in owner.',
    ),
    javaExample(
      'dto', 'Data Transfer Object (DTO)',
      'Map a stored task into a response record. The response carries the fields the frontend needs and leaves the database owner field internal.',
      { filename: 'TaskResponseDto.java', source: taskResponseDto },
      'TaskResponse[id=1, title=Review Java, complete=true]',
      'The persistent tracker similarly maps TaskEntity to a Task response record. The DTO defines the response fields. The service still checks task ownership before it constructs the response.',
    ),
  ],
};
