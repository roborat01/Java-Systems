import notificationFamily from './examples/patterns/NotificationFamily.java?raw';
import taskBuilder from './examples/patterns/TaskBuilder.java?raw';
import taskPrototype from './examples/patterns/TaskPrototype.java?raw';
import taskAdapter from './examples/patterns/LegacyTaskAdapter.java?raw';
import bookingBridge from './examples/patterns/BookingBridge.java?raw';
import taskComposite from './examples/patterns/TaskComposite.java?raw';
import loggingDecorator from './examples/patterns/LoggingDecorator.java?raw';
import bookingFacade from './examples/patterns/BookingFacade.java?raw';
import sharedTaskLabel from './examples/patterns/SharedTaskLabel.java?raw';
import lazyReportProxy from './examples/patterns/LazyReportProxy.java?raw';
import { javaExample } from './java-example';

export const creationalPatterns = {
  slug: 'creational-patterns',
  examples: [
    javaExample(
      'abstract-factory', 'Abstract Factory',
      'Send a notification with a matching receipt. Each factory creates a compatible pair of products while send() uses their interfaces.',
      { filename: 'NotificationFamily.java', source: notificationFamily },
      'Email: Studio booked\nEmail receipt\nSMS: Studio booked\nSMS delivery report',
      'Use this when several objects must vary together. Adding a new product type means updating every factory. A factory for one interface is usually enough when you only need one product.',
    ),
    javaExample(
      'builder', 'Builder',
      'Require a title up front, then name optional settings as you assemble a task. Calling build() produces the record.',
      { filename: 'TaskBuilder.java', source: taskBuilder },
      'Task[title=Review Java, urgent=true, assignee=Maya]',
      'A builder keeps several optional settings readable at the call site. A constructor or record is usually enough when there are only a few required values.',
    ),
    javaExample(
      'prototype', 'Prototype',
      'Create a Friday task from a weekly template. Copy the label list so editing the new task leaves the template intact.',
      { filename: 'TaskPrototype.java', source: taskPrototype },
      '[review]\n[review, urgent]',
      'Decide which fields are safe to share. A new list is enough for immutable strings. Mutable objects inside that list may also need copying.',
    ),
  ],
};

export const structuralPatterns = {
  slug: 'structural-patterns',
  examples: [
    javaExample(
      'adapter', 'Adapter',
      'A legacy reader exposes readTaskLabel(). The adapter presents it through the TaskReader interface the rest of the app expects.',
      { filename: 'LegacyTaskAdapter.java', source: taskAdapter },
      'Review Java',
      'Use an adapter at the boundary with a legacy or third-party API. Keep field conversion and naming differences at that boundary.',
    ),
    javaExample(
      'bridge', 'Bridge',
      'A booking message can be standard or priority, and each message can go over email or SMS. A Channel lets those two choices vary independently.',
      { filename: 'BookingBridge.java', source: bookingBridge },
      'Email: Booking confirmed\nEmail: Priority: booking confirmed\nSMS: Priority: booking confirmed',
      'A bridge helps when both dimensions need to grow. Each new message can reuse every channel, and each new channel can send existing messages.',
    ),
    javaExample(
      'composite', 'Composite',
      'Use a WorkItem interface for both individual tasks and groups. A group totals its children even when some are groups themselves.',
      { filename: 'TaskComposite.java', source: taskComposite },
      'Total minutes: 45',
      'Composite fits trees such as task groups or menus. Keep the common interface focused on operations that make sense on both a leaf and a group.',
    ),
    javaExample(
      'decorator', 'Decorator',
      'Wrap a task reader in a second reader that adds logging and delegates the work through the same interface.',
      { filename: 'LoggingDecorator.java', source: loggingDecorator },
      'Reading task\nReview Java',
      'Decorators can be combined, and their order can matter. For example, logging outside a cache sees every read while logging inside it sees cache misses.',
    ),
    javaExample(
      'facade', 'Facade',
      'Expose one reserve() operation to a caller while the facade coordinates the calendar and confirmation subsystems.',
      { filename: 'BookingFacade.java', source: bookingFacade },
      'Reserved 10:00\nQueued confirmation for 10:00',
      'A facade simplifies the public entry point. In the real booking lab a database transaction makes the reservation and outbox insert atomic.',
    ),
    javaExample(
      'flyweight', 'Flyweight',
      'Two tasks keep distinct titles but share the same immutable label style. The map reuses the style for each label key.',
      { filename: 'SharedTaskLabel.java', source: sharedTaskLabel },
      'Read about Flyweight / Practice Java\nSame style object: true',
      'Keep shared state immutable and task-specific data separate. Use sharing when you have enough repeated data for it to make a measurable difference.',
    ),
    javaExample(
      'proxy', 'Proxy',
      'The lazy report has the same interface as the real report. It loads the real report on the first render and reuses it on the second.',
      { filename: 'LazyReportProxy.java', source: lazyReportProxy },
      'Report requested\nLoading booking report\nBookings: 2\nBookings: 2',
      'A proxy controls access to an object. This version demonstrates deferred loading in a single thread. A shared proxy needs safe initialization.',
    ),
  ],
};
