import bookingSchema from '../../examples/booking-lab/src/main/resources/db/migration/V1__booking_schema.sql?raw';
import outbox from '../../examples/booking-lab/src/main/java/dev/javasystems/booking/confirmations/ConfirmationOutbox.java?raw';
import atomicSlot from './examples/AtomicSlotClaim.java?raw';
import sameKeyRetry from './examples/SameKeyRetry.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

const bookingSetup = { slug: 'booking-and-concurrency', section: 'booking-setup', label: 'Set up the booking lab' };

export const httpContracts: Lesson = {
  slug: 'http-and-api-contracts',
  title: 'HTTP and API contracts',
  category: 'Backend essentials',
  description: 'Read an HTTP request as a method, URL, and body, then check the status and shape of the response.',
  examples: [
    {
      id: 'get-request',
      title: 'Read a list with GET',
      description: 'Ask for the task collection from a freshly started backend. The URL identifies the collection and the status tells the client how the request went.',
      files: [],
      commands: 'curl -sS -i http://localhost:8080/api/tasks',
      output: 'HTTP/1.1 200 OK\n…\n[]',
      note: 'The React tracker expects a JSON array. An empty array lets it render the empty state. In a browser, an API on a different port also needs to allow the frontend origin through CORS.',
    },
    {
      id: 'post-request',
      title: 'Send JSON with POST',
      description: 'Save the JSON shown here as task.json in your terminal directory. The header describes the request body, and HTTP 201 reports that a task was created.',
      files: [{ filename: 'task.json', source: '{"title":"Review HTTP"}' }],
      commands: 'curl -sS -i -H "Content-Type: application/json" --data-binary "@task.json" http://localhost:8080/api/tasks',
      output: 'HTTP/1.1 201 Created\n…\n{"id":1,"title":"Review HTTP","complete":false}',
      note: 'Both implementations return the assigned ID, title, and completion flag. The ID increases as tasks are added. Keep the JSON property types and error responses stable so the same frontend works with both servers.',
    },
  ],
};

export const transactions: Lesson = {
  slug: 'transactions-and-concurrency',
  title: 'Transactions and concurrency',
  category: 'Advanced backend',
  description: 'Follow a race between two requests and see where a shared database enforces the booking rule.',
  examples: [
    javaExample(
      'in-process-race',
      'Allow one winner inside a process',
      'Two threads try to flip one shared flag atomically. Either may win, but the count of successful calls is always one.',
      { filename: 'AtomicSlotClaim.java', source: atomicSlot },
      'Winning requests: 1',
      'Each server process would have its own flag. To protect the same booking across Java processes, put the invariant in the database they share.',
    ),
    {
      id: 'database-transaction',
      title: 'Enforce the invariant in PostgreSQL',
      description: 'The booking lab creates a unique constraint on slot_id. Run its checker from the booking project while the lab is running.',
      files: [{ filename: 'V1__booking_schema.sql', source: bookingSchema }],
      commands: 'node check-bookings.mjs',
      output: 'One winner (201), one conflict (409), and one matching replay (200).',
      runIn: bookingSetup,
      note: 'A read can become stale between the availability check and the insert. PostgreSQL resolves the competing writes. The transaction commits the new booking and its confirmation outbox row together.',
    },
  ],
};

export const reliableWork: Lesson = {
  slug: 'retries-and-background-jobs',
  title: 'Retries and background jobs',
  category: 'Advanced backend',
  description: 'Reuse request keys after uncertain responses and hand off work that should happen after a transaction commits.',
  examples: [
    javaExample(
      'idempotency-key',
      'Replay a request with the same key',
      'The local example remembers the first result under a UUID. Calling it again with that key returns the existing result.',
      { filename: 'SameKeyRetry.java', source: sameKeyRetry },
      'Same booking: true\nStored bookings: 1',
      'The map demonstrates the idea in one process. The booking backend stores the key and result in PostgreSQL, so a retry can succeed after the API process restarts.',
    ),
    {
      id: 'transactional-outbox',
      title: 'Process work from a transactional outbox',
      description: 'The booking service writes a pending job in the same transaction as the reservation. The worker processes it later. Start the booking lab and run the checker from its directory to observe the result.',
      files: [{ filename: 'ConfirmationOutbox.java', source: outbox }],
      commands: 'node check-bookings.mjs',
      output: 'Both bookings have one processed confirmation and now appear unavailable.',
      runIn: bookingSetup,
      note: 'The worker uses SKIP LOCKED to leave rows another worker has claimed. This lab records simulated delivery in PostgreSQL. A real notification provider needs deduplication because a worker can crash between sending and recording success.',
    },
  ],
};
