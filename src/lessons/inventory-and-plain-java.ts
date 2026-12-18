import httpClient from '../../examples/inventory/src/http-client.ts?raw';
import schema from '../../examples/inventory-api/src/main/resources/db/migration/V1__inventory.sql?raw';
import type { Lesson } from './types';

export const inventoryAndPlainJava: Lesson = {
  slug: 'inventory-and-plain-java',
  title: 'Inventory with React and plain Java',
  category: 'Sample app',
  description: 'Connect the existing React inventory to a JDK HTTP server. Use PostgreSQL for products, accounts, and sessions, and store images beside the local backend.',
  review: [
    { slug: 'packages-and-access', section: 'use-an-import', concept: 'Packages and access', explanation: 'Find InventoryServer and the package-private classes it uses inside dev.javasystems.inventory.' },
    { slug: 'inventory-with-mock-data', section: 'inventory-client-contract', concept: 'The shared inventory contract', explanation: 'The same React screens call either the browser mock or the HTTP client.' },
    { slug: 'local-development', section: 'native-postgres', concept: 'PostgreSQL without Docker', explanation: 'Use the same local database tools with a separate inventory database and role.' },
    { slug: 'postgres-and-production', section: 'jdbc-task-list', concept: 'JDBC and prepared statements', explanation: 'The inventory API binds request data as query parameters, as in the task persistence example.' },
  ],
  examples: [
    {
      id: 'inventory-schema',
      title: 'Trace the inventory schema',
      description: 'Flyway runs the migration at startup. A unique SKU prevents duplicate products, and the session table links each token hash to an account. The image ID points to a server-named file.',
      files: [{ filename: 'V1__inventory.sql', source: schema }],
      commands: 'mvn package\njava -jar target/inventory-api.jar',
      output: 'Inventory API on http://127.0.0.1:8088 for browser origin http://localhost:5175',
      note: 'Run these commands after following the backend README. Restart the JAR with the same database and image directory to keep products and photos.',
    },
    {
      id: 'inventory-http-client',
      title: 'Follow a React request through the HTTP client',
      description: 'React sends JSON for account actions and multipart forms for product and profile images. Vite routes /api calls to Java. The browser sends the session cookie on requests to that origin, including image requests.',
      files: [{ filename: 'http-client.ts', source: httpClient }],
      commands: 'node check-inventory.mjs',
      output: 'Inventory contract passed: sessions, profile and product images, shared product CRUD, and admin user management.',
      note: 'Run the checker from the backend folder with the server and the local demo admin enabled. It verifies a normal user cannot manage accounts and removes the records it creates.',
    },
  ],
};
