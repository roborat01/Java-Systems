import controller from '../../examples/task-api-spring/src/main/java/dev/javasystems/taskspring/TaskController.java?raw';
import type { Lesson } from './types';

export const reactAndSpringBoot: Lesson = {
  slug: 'react-and-spring-boot',
  title: 'React and Spring Boot',
  category: 'Backend development',
  description: 'Swap the plain Java server for Spring Boot and follow the same React requests through Spring MVC.',
  review: [
    { slug: 'libraries-and-dependencies', section: 'spring-managed-versions', concept: 'Spring Boot starters', explanation: 'The Spring Boot parent manages the web starter version. Trace that same starter in the persistent API’s dependency tree.' },
    { slug: 'http-and-api-contracts', concept: 'HTTP contracts', explanation: 'Both servers return the same task JSON and statuses, so switching servers needs no change in React.' },
    { slug: 'classes-and-objects', section: 'task-lifecycle', concept: 'OOP and encapsulation', explanation: 'TaskService owns the task collection. The controller calls its methods to operate on it.' },
    { slug: 'dependency-injection-and-singleton', section: 'singleton-scope', concept: 'Constructor injection and singleton scope', explanation: 'Spring injects TaskService into TaskController. The default singleton scope shares one service instance per bean definition and container.' },
    { slug: 'factory-pattern', section: 'simple-factory', concept: 'Client factories', explanation: 'The React tracker chooses a client at startup and creates it with a factory function.' },
  ],
  examples: [
    {
      id: 'spring-controller',
      title: 'Follow a request through the controller',
      description: 'Spring matches GET /api/tasks to the list method. The controller calls its injected service and Spring serializes the returned list as JSON.',
      files: [{ filename: 'TaskController.java', source: controller }],
      commands: 'curl -sS http://localhost:8080/api/tasks',
      output: '[]',
      note: 'A freshly started backend has an empty store. Open the React tracker, add a task, and mark it done. Compare the methods, URLs, and responses in the Network panel with those from the plain Java lesson.',
    },
    {
      id: 'spring-validation',
      title: 'Compare a validation error',
      description: 'Save the following JSON as task.json in your terminal’s current directory. Spring binds the request body, then the controller checks that the title is a string. This request returns HTTP 400.',
      files: [{ filename: 'task.json', source: '{"title":7}' }],
      commands: 'curl -sS -H "Content-Type: application/json" --data-binary "@task.json" http://localhost:8080/api/tasks',
      output: '{"error":{"code":"INVALID_TITLE","message":"A task title is required."}}',
      note: 'Try the same request after switching back to the plain Java server. The shared checker exercises this error and the success cases on either backend.',
    },
  ],
};
