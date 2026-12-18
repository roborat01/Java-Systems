import bookingService from '../../examples/booking-lab/src/main/java/dev/javasystems/booking/reservations/BookingService.java?raw';
import threadComparison from '../../examples/booking-lab/experiments/ThreadComparison.java?raw';
import type { Lesson } from './types';

export const bookingAndConcurrency: Lesson = {
  slug: 'booking-and-concurrency',
  title: 'Booking and concurrency',
  category: 'System design',
  description: 'Build a booking flow that holds up when two people reserve the same slot or one client retries.',
  review: [
    { slug: 'behavioral-patterns-decisions', section: 'command', concept: 'Command and queued work', explanation: 'Compare the Command example’s in-memory queue with the booking lab’s persisted confirmation jobs.' },
    { slug: 'local-development', section: 'native-postgres', concept: 'Local PostgreSQL setup', explanation: 'Run the lab against a PostgreSQL database you install locally or already have access to.' },
    { slug: 'records-and-immutability', section: 'task-views', concept: 'OOP and immutable records', explanation: 'The booking and slot responses use records to carry values across module boundaries.' },
    { slug: 'dependency-injection-and-singleton', section: 'constructor-injection', concept: 'Constructor injection and shared beans', explanation: 'BookingService receives its catalog, database client, and outbox through its constructor. The Spring services use the default singleton scope and keep booking state in PostgreSQL.' },
    { slug: 'transactions-and-concurrency', section: 'database-transaction', concept: 'Transactions and concurrency', explanation: 'The database protects a slot from competing inserts and commits a booking with its pending job.' },
    { slug: 'retries-and-background-jobs', section: 'transactional-outbox', concept: 'Idempotency and the transactional outbox', explanation: 'A retry can return the same booking while the worker processes the confirmation independently.' },
  ],
  examples: [
    {
      id: 'booking-race',
      title: 'Race two requests for one slot',
      description: 'From the booking directory, run the checker with the app running. It races two requests with different keys for one slot, then two requests with the same key for another.',
      files: [{ filename: 'BookingService.java', source: bookingService }],
      commands: 'node check-bookings.mjs',
      output: 'One winner (201), one conflict (409), and one matching replay (200).',
      note: 'The unique constraint guarantees one booking per slot. The successful request ID also serves as the retry key, so returning the existing booking does not enqueue another confirmation. The checker consumes two slots.',
    },
    {
      id: 'thread-experiment',
      title: 'Measure waiting work with virtual threads',
      description: 'Run the JDK 21 experiment from the booking directory. It compares a 16-thread platform pool with a virtual thread per job. Every job waits 75 ms to simulate a blocking external call.',
      files: [{ filename: 'ThreadComparison.java', source: threadComparison }],
      commands: 'java experiments/ThreadComparison.java',
      output: 'Fixed pool (16 platform threads), median: 758 ms\nVirtual thread per job, median: 77 ms',
      note: 'Those medians came from three runs of 160 jobs on the development machine after warm-up. The fixed pool runs roughly ten waves. The virtual threads can wait together. Rerun to see your own timings, and measure a real provider before changing the worker.',
    },
  ],
};
