import validationChain from './examples/patterns/ValidationChain.java?raw';
import bookingCommand from './examples/patterns/BookingCommand.java?raw';
import interpreter from './examples/patterns/EstimateInterpreter.java?raw';
import iterator from './examples/patterns/PendingTaskIterator.java?raw';
import mediator from './examples/patterns/BookingMediator.java?raw';
import memento from './examples/patterns/DraftMemento.java?raw';
import observer from './examples/patterns/TaskObserver.java?raw';
import bookingState from './examples/patterns/BookingState.java?raw';
import strategy from './examples/patterns/TaskSortStrategy.java?raw';
import template from './examples/patterns/ReportTemplate.java?raw';
import visitor from './examples/patterns/WorkItemVisitor.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

export const behavioralDecisions: Lesson = {
  slug: 'behavioral-patterns-decisions',
  title: 'Behavioral patterns · Decisions and requests',
  category: 'Design patterns',
  description: 'Pass requests through checks, queue an operation, switch behavior with state, and vary algorithms or workflow steps.',
  review: [
    { slug: 'factory-pattern', section: 'factory-method', concept: 'Factory Method', explanation: 'The base class in the factory example controls the rendering flow and delegates creation to a subclass. Template Method applies that idea to steps in a workflow.' },
    { slug: 'retries-and-background-jobs', section: 'transactional-outbox', concept: 'Jobs that survive process restarts', explanation: 'The booking lab persists its work in PostgreSQL. The small Command example uses an in-memory queue.' },
  ],
  examples: [
    javaExample(
      'chain-of-responsibility', 'Chain of Responsibility',
      'Pass a task title through a sequence of validation checks. A check can return an error or forward the title to the next check.',
      { filename: 'ValidationChain.java', source: validationChain },
      'Title required\nAccepted',
      'Order is part of the behavior. Validate required fields before applying checks that assume those fields are present.',
    ),
    javaExample(
      'command', 'Command',
      'Represent a booking confirmation and its slot as an object. Put two commands in a queue and invoke each through execute().',
      { filename: 'BookingCommand.java', source: bookingCommand },
      'Confirm 10:00\nConfirm 11:00',
      'Use commands to separate creating a request from running it. For a durable queue, persist the command data and define how retried jobs avoid duplicate effects.',
    ),
    javaExample(
      'interpreter', 'Interpreter',
      'Represent a tiny language for estimates with two expression types. Each addition evaluates its child expressions before adding their results.',
      { filename: 'EstimateInterpreter.java', source: interpreter },
      'Estimated minutes: 45',
      'A small grammar can map cleanly to objects. This example creates the expression tree directly. Reading an expression from text would require a parser.',
    ),
    javaExample(
      'state', 'State',
      'Delegate confirm() to the current booking state. A pending booking moves to confirmed, and a confirmed booking handles another request differently.',
      { filename: 'BookingState.java', source: bookingState },
      'Booking confirmed\nAlready confirmed',
      'State objects help when each state has several rules or transitions. A small enum with a conditional can be clearer for one simple transition.',
    ),
    javaExample(
      'strategy', 'Strategy',
      'Pass a Comparator into one function that finds the first task. Swap the comparison to choose by title or estimated time.',
      { filename: 'TaskSortStrategy.java', source: strategy },
      'Build sample\nReview notes',
      'Java lambdas and method references make small strategies easy to pass around. The caller can select the rule without changing the code that executes it.',
    ),
    javaExample(
      'template-method', 'Template Method',
      'Keep report printing in a final base-class method. Each subclass supplies the body inside the common header and footer.',
      { filename: 'ReportTemplate.java', source: template },
      'Java Systems report\nBookings: 2\nEnd of report\nJava Systems report\nOpen tasks: 3\nEnd of report',
      'Use a template when the workflow order is stable and subclasses only need a few well-defined hooks. If a step must be replaceable at runtime, passing a Strategy is often simpler.',
    ),
  ],
};

export const behavioralCollaboration: Lesson = {
  slug: 'behavioral-patterns-collaboration',
  title: 'Behavioral patterns · Object collaboration',
  category: 'Design patterns',
  description: 'Traverse a collection, coordinate peers, restore state, notify subscribers, and define operations across a family of object types.',
  examples: [
    javaExample(
      'iterator', 'Iterator',
      'Expose unfinished tasks through Iterable. The caller can use a for-each loop and leave the filtering and traversal to the collection.',
      { filename: 'PendingTaskIterator.java', source: iterator },
      'Review interfaces\nTry Iterator',
      'Java already provides Iterable and Iterator interfaces. Use them when you want callers to traverse values without knowing how those values are stored or selected.',
    ),
    javaExample(
      'mediator', 'Mediator',
      'Let BookingForm coordinate the picker and confirmation button. A slot selection enables confirmation without wiring the controls directly to one another.',
      { filename: 'BookingMediator.java', source: mediator },
      'Confirm enabled: false\nConfirm enabled: true',
      'A mediator reduces direct connections between peers. Give it a clear boundary so it does not accumulate unrelated screen or business logic.',
    ),
    javaExample(
      'memento', 'Memento',
      'Save a draft snapshot before renaming it. Restore the snapshot to undo the change while the draft manages its own internal data.',
      { filename: 'DraftMemento.java', source: memento },
      'Learn Maven\nReview Java',
      'A memento is useful for undo or checkpoints. With mutable state, take a copy of the fields you need to restore and decide how many snapshots to keep.',
    ),
    javaExample(
      'observer', 'Observer',
      'Subscribe a logger and a UI callback to task completion. The task publisher notifies both through the same Consumer interface.',
      { filename: 'TaskObserver.java', source: observer },
      'Log: completed Review Java\nUI: refreshed',
      'This small example invokes listeners synchronously. Decide how a real publisher handles listener exceptions, slow listeners, and unsubscribe requests.',
    ),
    javaExample(
      'visitor', 'Visitor',
      'Traverse tasks and bookings using a common WorkItem interface. Each item calls the visitor method for its own type so the visitor can print the right summary.',
      { filename: 'WorkItemVisitor.java', source: visitor },
      'Task: Review Java\nBooking: 10:00',
      'Visitor makes it easier to add operations for a stable set of types. Adding a new type changes the visitor interface and each existing visitor.',
    ),
  ],
};
