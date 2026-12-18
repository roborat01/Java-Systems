import clientContract from '../../examples/inventory/src/inventory.ts?raw';
import type { Lesson } from './types';

export const inventoryWithMockData: Lesson = {
  slug: 'inventory-with-mock-data',
  title: 'Inventory with React and mock data',
  category: 'Sample app',
  description: 'Run the first version of a shared inventory and try the same user and admin workflows that the Java backends will implement.',
  review: [
    { slug: 'http-and-api-contracts', concept: 'HTTP and API contracts', explanation: 'The inventory contract describes who can call each operation, which fields it accepts, and what the frontend should expect.' },
    { slug: 'interfaces-and-inheritance', section: 'compose-notifier', concept: 'Program to an interface', explanation: 'The React screens use an InventoryClient contract. The mock provides the same operations that the later HTTP client will call.' },
  ],
  examples: [
    {
      id: 'inventory-client-contract',
      title: 'Read the frontend contract',
      description: 'Follow Product, User, and InventoryClient from the data the screens render to the operations they call. Open API.md in the download to see the planned HTTP routes and permission rules.',
      files: [{ filename: 'inventory.ts', source: clientContract }],
      commands: 'npm run build',
      output: 'Vite builds the inventory app into dist/',
      note: 'The same React screens will be used with Plain Java, Spring Boot, and Quarkus. The TypeScript interface covers the client operations and the API document specifies the server behavior.',
    },
    {
      id: 'inventory-user-workflows',
      title: 'Try a user and an admin workflow',
      description: 'Sign up as a normal user, add a product with a unique SKU, attach a photo, and edit your profile. Sign out and try the seeded admin account. Use its Users page to edit the practice account.',
      files: [],
      commands: 'npm run dev',
      output: 'Products and profile changes survive a reload.\nThe Users page is available to admins.',
      note: 'Browser storage holds the demo data and the current tab holds the session. Use sample account details. A real backend must enforce the same access rules on the server.',
    },
  ],
};
