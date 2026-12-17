import controller from '../../examples/task-api-spring/src/main/java/dev/javasystems/taskspring/TaskController.java?raw';
import type { Lesson } from './types';

export const reactAndSpringBoot: Lesson = {
  slug: 'react-and-spring-boot',
  title: 'React and Spring Boot',
  category: 'Backend development',
  description: 'Swap the plain Java server for Spring Boot and follow the same React requests through Spring MVC.',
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
