import joins from './examples/inventory-joins.sql?raw';
import joinCounts from './examples/inventory-join-counts.sql?raw';
import fetching from './examples/jpa-fetching.sql?raw';
import fetchShapes from './examples/jpa-fetch-shapes.sql?raw';
import versionCheck from './examples/jpa-version-check.sql?raw';
import cascade from './examples/jpa-cascade-boundary.sql?raw';
import type { Example, Lesson } from './types';

function sqlExample(id: string, title: string, description: string, filename: string, source: string, output: string, note: string): Example {
  return {
    id, title, description, output, note,
    files: [{ filename, source }],
    commands: `psql -X -qAt -v ON_ERROR_STOP=1 -h localhost -U inventory -d inventory -f ${filename}`,
  };
}

export const sqlJoins: Lesson = {
  slug: 'sql-joins',
  title: 'SQL joins for Java developers',
  category: 'Backend essentials',
  description: 'Predict which rows a join returns before mapping them into a Java response.',
  review: [
    { slug: 'database-relationships-and-jpa', section: 'choose-cardinality', concept: 'Database relationships', explanation: 'Cardinality tells you when one parent row can appear more than once in a join result.' },
  ],
  examples: [
    sqlExample(
      'inner-and-left-joins', 'Compare an inner join and a left join',
      'Maya has two sessions and Pat has none. Run both joins with the same condition. Compare how many rows each account contributes.',
      'inventory-joins.sql', joins,
      'INNER: Maya / session 10\nINNER: Maya / session 11\nLEFT: Maya / session 10\nLEFT: Maya / session 11\nLEFT: Pat / no session',
      'The left join keeps Pat and fills in null for the missing session. Maya appears twice because two rows meet the join condition.',
    ),
    sqlExample(
      'count-related-rows', 'Count active sessions, including zero',
      'Put the active-session filter in the ON condition so an account stays in the result even when it has no active sessions.',
      'inventory-join-counts.sql', joinCounts,
      'Maya: 1 active sessions\nPat: 0 active sessions',
      'COUNT(s.id) ignores a missing child, while COUNT(*) counts the parent row preserved by the left join. Moving s.active to WHERE would drop parents with no matching active session.',
    ),
  ],
};

export const jpaFetching: Lesson = {
  slug: 'jpa-fetching-and-n-plus-one',
  title: 'JPA fetching and the N+1 query problem',
  category: 'Advanced persistence',
  description: 'Recognize when loading related records causes extra queries. Choose between fetching entities and projecting a read-only summary.',
  review: [
    { slug: 'sql-joins', section: 'count-related-rows', concept: 'Joins and counts', explanation: 'Work out the data shape in SQL before choosing a JPA fetching strategy.' },
  ],
  examples: [
    sqlExample(
      'count-query-round-trips', 'Reproduce the query pattern in SQL',
      'The first query lists three account IDs. psql then runs one additional count for each account, which models an N+1 access pattern. Run a grouped join to return the same counts in one query.',
      'jpa-fetching.sql', fetching,
      'Accounts: 1, 2, 3\nPer account 1: 2\nPer account 2: 0\nPer account 3: 1\nGrouped 1: 2\nGrouped 2: 0\nGrouped 3: 1',
      'This lab makes the query pattern visible in psql. In Hibernate, enable SQL logging and count the statements actually sent for one request. Query behavior depends on the mapping, query, and persistence context.',
    ),
    sqlExample(
      'compare-fetch-shapes', 'Compare detail rows with a summary',
      'A result containing account and session details can repeat an account across rows. A grouped summary returns one row per account with the count.',
      'jpa-fetch-shapes.sql', fetchShapes,
      'Detail rows: 3\nSummary for Maya: 2\nSummary for Pat: 0',
      'An entity fetch join fits when you need the related objects. A projection fits a read-only list that only needs counts or selected fields. A joined collection can increase the number of result rows, so examine the query before combining it with pagination.',
    ),
  ],
};

export const jpaLifecycle: Lesson = {
  slug: 'jpa-lifecycle-cascades-and-locking',
  title: 'JPA lifecycle, cascades, and locking',
  category: 'Advanced persistence',
  description: 'Decide when changes are written, who owns a related record’s lifecycle, and how to handle conflicting edits.',
  review: [
    { slug: 'transactions-and-concurrency', concept: 'Transaction boundaries', explanation: 'A transaction determines which changes succeed or fail together.' },
    { slug: 'inventory-and-spring-boot', section: 'inventory-product-repository', concept: 'Pessimistic locking in the inventory', explanation: 'The existing inventory uses an update lock for product changes. Compare that with the version check in this lesson.' },
  ],
  examples: [
    sqlExample(
      'check-a-stale-version', 'Reject an update based on a stale version',
      'Two editors start with version zero. The first update increments it. The second uses its old version and matches no rows, so it cannot overwrite the first.',
      'jpa-version-check.sql', versionCheck,
      'First update matched: 1\nStale update matched: 0\nLAMP: quantity 7, version 1',
      'The sequential statements simulate two edits based on the same old version. In JPA, a mapped @Version field lets the provider check the version for entity updates. Show the conflict and let the client reload before trying again. Bulk updates need their own version checks.',
    ),
    sqlExample(
      'follow-a-database-cascade', 'Follow an account deletion to its sessions',
      'The foreign key specifies ON DELETE CASCADE, as in the inventory schema. Deleting one account removes its sessions and keeps the other account’s session.',
      'jpa-cascade-boundary.sql', cascade,
      'Sessions before account deletion: 3\nRemaining session IDs: 20',
      'The database applies this rule even when the DELETE comes from SQL. A JPA remove cascade instead propagates an entity operation through a mapped Java association. Use a cascade for dependents whose lifecycle belongs to the parent.',
    ),
  ],
};
