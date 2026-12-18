import repository from '../../examples/inventory-api-spring/src/main/java/dev/javasystems/inventoryspring/ProductRepository.java?raw';
import security from '../../examples/inventory-api-spring/src/main/java/dev/javasystems/inventoryspring/InventorySecurity.java?raw';
import type { Lesson } from './types';

export const inventoryAndSpringBoot: Lesson = {
  slug: 'inventory-and-spring-boot',
  title: 'Inventory with React and Spring Boot',
  category: 'Sample app',
  description: 'Switch the inventory backend to Spring MVC, Spring Security, and Spring Data JPA. Keep the same frontend, database, and uploaded images.',
  review: [
    { slug: 'debugging-java', section: 'debugger-setup', concept: 'Debug a product request', explanation: 'Put a breakpoint in InventoryController.product() and follow the call to InventoryService.product().' },
    { slug: 'optional-and-missing-values', section: 'empty-versus-zero', concept: 'Handle a missing product', explanation: 'The inventory service uses orElseThrow() to turn an empty repository result into a product-not-found error.' },
    { slug: 'database-relationships-and-jpa', section: 'map-session-account', concept: 'Account and session cardinality', explanation: 'Trace the session entity’s @ManyToOne association and the PostgreSQL foreign key that enforces it.' },
    { slug: 'inventory-and-plain-java', section: 'inventory-http-client', concept: 'The existing inventory API', explanation: 'The React client still sends the same JSON and multipart requests through the Vite proxy.' },
    { slug: 'backend-patterns', section: 'repository', concept: 'Repository pattern', explanation: 'Spring Data implements the repository interfaces and the service controls the transaction.' },
    { slug: 'postgres-and-production', section: 'jpa-task-list', concept: 'JPA and database migrations', explanation: 'Flyway creates the schema and Hibernate validates the entity mappings against it.' },
  ],
  examples: [
    {
      id: 'inventory-product-repository',
      title: 'Replace JDBC queries with a Spring Data repository',
      description: 'Spring Data derives the product listing from its method name. The explicit lock query serializes updates to an existing product while the service replaces its image and changes its quantity.',
      files: [{ filename: 'ProductRepository.java', source: repository }],
      commands: 'mvn package\njava -jar target/inventory-api-spring.jar',
      output: 'Spring Boot starts the inventory API on port 8088.',
      note: 'Use the same PostgreSQL database and absolute image directory as the plain Java version to retain existing records and photos.',
    },
    {
      id: 'inventory-role-rules',
      title: 'Read the routes protected by Spring Security',
      description: 'The session filter reads the opaque cookie and resolves the account from PostgreSQL. The filter chain permits sign-in and sign-up and limits /api/users to admins. The service still prevents admins from deleting or demoting themselves.',
      files: [{ filename: 'InventorySecurity.java', source: security }],
      commands: 'node check-inventory.mjs',
      output: 'Inventory contract passed: sessions, profile and product images, shared product CRUD, and admin user management.',
      note: 'Run the checker in the backend download after enabling the demo admin. The same script runs against plain Java, so the backend can change while the frontend contract stays stable.',
    },
  ],
};
