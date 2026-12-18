import resource from '../../examples/task-read-quarkus/src/main/java/dev/javasystems/quarkus/TaskResource.java?raw';
import cors from '../../examples/task-read-quarkus/src/main/resources/application.properties?raw';
import type { Lesson } from './types';

export const reactAndQuarkus: Lesson = {
  slug: 'react-and-quarkus',
  title: 'React and Quarkus',
  category: 'Sample app',
  description: 'Connect the React tracker to the Quarkus task reader and see how it uses the shared task contract.',
  examples: [
    {
      id: 'quarkus-task-reader',
      title: 'Read the same task shape in React',
      description: 'The Quarkus resource returns a list of Java records. Start it with the configured sample title from the setup above. Then open the React tracker to see that title.',
      files: [{ filename: 'TaskResource.java', source: resource }],
      commands: 'curl -sS http://localhost:8089/api/tasks',
      output: '[{"id":1,"title":"Review Java","complete":false}]',
      note: 'Read-only mode uses the same task-list client and shows the status of each task. The Quarkus exercise implements the GET endpoint.',
    },
    {
      id: 'quarkus-cors',
      title: 'Check the allowed frontend origin',
      description: 'The browser sees ports 5174 and 8089 as different origins. Quarkus allows GET requests from the local React origins declared in the configuration.',
      files: [{ filename: 'application.properties', source: cors }],
      commands: 'curl -sS -i -H "Origin: http://localhost:5174" http://localhost:8089/api/tasks',
      output: 'access-control-allow-origin: http://localhost:5174',
      note: 'Look for that header in the browser Network panel or terminal response. Header names may appear in a different case. Use curl.exe if PowerShell treats curl as an alias.',
    },
  ],
  review: [
    { slug: 'libraries-and-dependencies', section: 'quarkus-bom', concept: 'Quarkus BOM', explanation: 'The BOM manages compatible dependency versions. The REST Jackson extension supplies JSON support.' },
    { slug: 'http-and-api-contracts', section: 'get-request', concept: 'HTTP and CORS', explanation: 'React uses GET and reads the same task-array JSON from a separate origin.' },
    { slug: 'records-and-immutability', section: 'task-views', concept: 'Records and immutability', explanation: 'The Task record provides the fields React renders.' },
    { slug: 'dependency-injection-and-singleton', section: 'constructor-injection', concept: 'Constructor injection', explanation: 'Quarkus CDI supplies the configured sample title to TaskResource.' },
    { slug: 'factory-pattern', section: 'simple-factory', concept: 'Factory functions', explanation: 'The React tracker creates its configured HTTP client with createHttpClient.' },
  ],
};
