import springController from '../../examples/task-api-spring/src/main/java/dev/javasystems/taskspring/TaskController.java?raw';
import quarkusResource from '../../examples/task-read-quarkus/src/main/java/dev/javasystems/quarkus/TaskResource.java?raw';
import type { Lesson } from './types';

export const springBootAndQuarkus: Lesson = {
  slug: 'spring-boot-and-quarkus',
  title: 'Spring Boot and Quarkus',
  category: 'System design',
  description: 'Run the same task-list route in two Java frameworks and compare routing, packaging, and startup.',
  review: [
    { slug: 'http-and-api-contracts', section: 'get-request', concept: 'HTTP contracts', explanation: 'The comparison checks that both GET endpoints return the same task-array JSON.' },
    { slug: 'records-and-immutability', section: 'task-views', concept: 'Records and immutability', explanation: 'Both samples use a Task record for their response shape.' },
    { slug: 'dependency-injection-and-singleton', section: 'constructor-injection', concept: 'Dependency injection', explanation: 'Spring supplies the task service and Quarkus CDI supplies the sample configuration.' },
  ],
  examples: [
    {
      id: 'quarkus-get',
      title: 'Read the tasks with Quarkus',
      description: 'In Quarkus, @Path and @GET map the request to the list method. The JSON extension serializes each task record using the familiar fields.',
      files: [{ filename: 'TaskResource.java', source: quarkusResource }],
      commands: 'curl -sS http://localhost:8089/api/tasks',
      output: '[]',
      note: 'The default fixture is empty. The README shows how to seed a task for a comparison. Quarkus covers the read route in this lab.',
    },
    {
      id: 'compare-frameworks',
      title: 'Compare requests and startup',
      description: 'Build both JARs and run this command from the Quarkus project. Spring MVC maps the same URL through @GetMapping. The checker creates a task in Spring Boot and compares the returned JSON with the Quarkus fixture.',
      files: [{ filename: 'TaskController.java', source: springController }],
      commands: 'node compare-task-read.mjs ../task-api-spring/target/task-api-spring.jar',
      output: 'GET /api/tasks returned the same sample JSON in all trials.\nSpring Boot median time to HTTP response: 3067 ms\nQuarkus median time to HTTP response: 1275 ms',
      note: 'The checker reports median time from process launch to the first successful GET. This compares the packaged examples on your machine. The Spring Boot app also contains the Phase 5 write endpoints, so the numbers do not isolate framework overhead.',
    },
  ],
};
