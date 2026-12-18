import taskStore from '../../examples/task-api/src/main/java/dev/javasystems/taskapi/TaskStore.java?raw';
import type { Lesson } from './types';

export const reactAndPlainJava: Lesson = {
  slug: 'react-and-plain-java',
  title: 'React and plain Java',
  category: 'Backend development',
  description: 'Run a React tracker and a Java API locally, then follow a request from the browser into Java and back.',
  review: [
    { slug: 'libraries-and-dependencies', section: 'direct-and-transitive', concept: 'Jackson and transitive dependencies', explanation: 'The Maven project declares Jackson Databind for JSON and JUnit for tests.' },
    { slug: 'http-and-api-contracts', concept: 'HTTP contracts', explanation: 'React sends GET, POST, and PATCH. The handler validates each request and writes JSON and an HTTP status.' },
    { slug: 'classes-and-objects', section: 'task-lifecycle', concept: 'OOP and encapsulation', explanation: 'TaskStore keeps the task map private and exposes operations for listing, adding, and completing tasks.' },
    { slug: 'dependency-injection-and-singleton', section: 'constructor-injection', concept: 'Constructor injection', explanation: 'TaskServer creates one store per server and passes it to TaskHandler as a constructor argument.' },
    { slug: 'factory-pattern', section: 'simple-factory', concept: 'Simple factories', explanation: 'React uses createHttpClient to assemble the HTTP client. TaskServer.start creates and configures the Java server.' },
  ],
  examples: [
    {
      id: 'list-tasks',
      title: 'List tasks over HTTP',
      description: 'The React client sends GET /api/tasks when the page opens. The Java handler reads the method and path, asks the store for a snapshot, and serializes the result as JSON with status 200.',
      files: [{ filename: 'TaskStore.java', source: taskStore }],
      commands: 'curl -sS http://localhost:8080/api/tasks',
      output: '[]',
      note: 'An empty response array is expected on a fresh server. The store keeps tasks in memory and lists the newest first. Refreshing React keeps the data as long as the Java process is still running.',
    },
    {
      id: 'create-and-complete',
      title: 'Create and complete a task',
      description: 'Save the JSON below as task.json in your terminal’s current directory. The POST sends that file as the request body. Java checks the content type, parses the JSON, and validates the title before creating the task.',
      files: [{ filename: 'task.json', source: '{"title":"  Review Java  "}' }],
      commands: 'curl -sS -i -H "Content-Type: application/json" --data-binary "@task.json" http://localhost:8080/api/tasks',
      output: 'HTTP/1.1 201 Created\n…\n{"id":1,"title":"Review Java","complete":false}',
      note: 'The ID is 1 on a fresh server and increases with each new task. To see validation fail, set the title in task.json to spaces and repeat the POST. Then refresh React, open the Network panel, and select Mark done on the valid task. Inspect the PATCH body {"complete":true} and its 200 response. The browser can send an OPTIONS preflight first because React and Java run on different ports.',
    },
  ],
};
