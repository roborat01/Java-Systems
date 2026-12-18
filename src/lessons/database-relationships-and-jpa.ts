import schema from './examples/relationship-cardinality.sql?raw';
import session from '../../examples/inventory-api-spring/src/main/java/dev/javasystems/inventoryspring/InventorySession.java?raw';
import type { Lesson } from './types';

export const databaseRelationshipsAndJpa: Lesson = {
  slug: 'database-relationships-and-jpa',
  title: 'Database relationships and JPA mapping',
  category: 'Backend essentials',
  description: 'Work out how many records can be related, enforce that rule in PostgreSQL, and map the relationship in Java.',
  review: [
    { slug: 'sql-joins', section: 'inner-and-left-joins', concept: 'Practice SQL joins', explanation: 'See which accounts appear when you read the sessions with an inner join or a left join.' },
    { slug: 'java-annotations', concept: 'Java annotations', explanation: 'JPA uses annotations to describe how Java fields and relationships map to database tables.' },
    { slug: 'local-development', section: 'native-postgres', concept: 'Local PostgreSQL setup', explanation: 'Connect to PostgreSQL with psql, pgAdmin, or a VS Code database client.' },
  ],
  examples: [
    {
      id: 'model-cardinality-in-sql',
      title: 'Model all three relationships in SQL',
      description: 'One account owns multiple sessions. At most one profile can use an account ID. The product–tag join table lets each product have multiple tags and each tag belong to multiple products.',
      files: [{ filename: 'relationship-cardinality.sql', source: schema }],
      commands: 'psql -X -qAt -v ON_ERROR_STOP=1 -h localhost -U inventory -d inventory -f relationship-cardinality.sql',
      output: 'Account 1: 2 sessions\nAccount 2: 0 sessions\nAccounts with a profile: 1\nHUB: office\nLAMP: lighting, office',
      note: 'Use your database role and database name if they differ. The script only creates temporary tables and rolls back at the end. The LEFT JOIN keeps the account with no sessions in the result.',
    },
    {
      id: 'map-session-account',
      title: 'Follow @ManyToOne in the Spring Boot inventory',
      description: 'The session entity points to one account. @JoinColumn identifies sessions.account_id, the foreign key that stores the link. The SQL migration makes that column required and enforces that the account exists.',
      files: [{ filename: 'InventorySession.java', source: session }],
      commands: 'node check-inventory.mjs',
      output: 'Inventory contract passed: sessions, profile and product images, shared product CRUD, and admin user management.',
      note: 'Enable the local demo admin before running the checker. It creates a session on sign-up, uses it to call the API, and checks that logout invalidates it. The session-to-account mapping is unidirectional in the current app.',
      runIn: { slug: 'inventory-and-spring-boot', section: 'inventory-spring-setup', label: 'Start the Spring Boot inventory API' },
    },
  ],
};
