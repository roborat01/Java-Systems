import repository from '../../examples/inventory-api-quarkus/src/main/java/dev/javasystems/inventoryquarkus/ProductRepository.java?raw';
import provider from '../../examples/inventory-api-quarkus/src/main/java/dev/javasystems/inventoryquarkus/InventoryIdentityProvider.java?raw';
import type { Lesson } from './types';

export const inventoryAndQuarkus: Lesson = {
  slug: 'inventory-and-quarkus',
  title: 'Inventory with React and Quarkus',
  category: 'Sample app',
  description: 'Finish the inventory project with Quarkus REST, CDI, and Panache while keeping the frontend, API routes, and PostgreSQL data.',
  review: [
    { slug: 'inventory-and-spring-boot', section: 'inventory-product-repository', concept: 'Compare the Spring Data repository', explanation: 'Both implementations keep persistence behind a repository. Spring Data derives the listing from a method name, and Panache passes a query fragment to list().' },
    { slug: 'inventory-and-plain-java', section: 'inventory-schema', concept: 'Reuse the PostgreSQL schema', explanation: 'All three Java versions use the same Flyway migration and store image references as UUIDs.' },
    { slug: 'libraries-and-dependencies', section: 'quarkus-bom', concept: 'Quarkus BOM', explanation: 'The platform BOM manages compatible versions for Quarkus REST, Panache, Flyway, and the PostgreSQL extension.' },
  ],
  examples: [
    {
      id: 'inventory-panache-repository',
      title: 'List and lock products with Panache',
      description: 'The Panache repository supplies the listing and an update lock. The service wraps product changes in a transaction so a concurrent update waits until that transaction finishes.',
      files: [{ filename: 'ProductRepository.java', source: repository }],
      commands: 'mvn package\njava -jar target/quarkus-app/quarkus-run.jar',
      output: 'Quarkus starts the inventory API on port 8088.',
      note: 'Keep the entire quarkus-app folder together. Reuse the previous database and the absolute path of the image directory to switch backends without recreating products.',
    },
    {
      id: 'inventory-quarkus-identity',
      title: 'Resolve a cookie to a Quarkus security identity',
      description: 'The cookie mechanism delegates to an identity provider. The provider looks up the session on a worker thread and attaches the account role. Quarkus checks that role on the user-management routes.',
      files: [{ filename: 'InventoryIdentityProvider.java', source: provider }],
      commands: 'node check-inventory.mjs',
      output: 'Inventory contract passed: sessions, profile and product images, shared product CRUD, and admin user management.',
      note: 'With the local demo admin enabled, run the same checker used for plain Java and Spring Boot. It verifies that an authenticated normal user still cannot manage accounts.',
    },
  ],
};
