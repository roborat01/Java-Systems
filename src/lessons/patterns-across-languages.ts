import javaFactory from './examples/TaskReaderFactory.java?raw';
import javaAdapter from './examples/patterns/LegacyTaskAdapter.java?raw';
import javaStrategy from './examples/patterns/TaskSortStrategy.java?raw';
import tsFactory from './examples/patterns/task-reader-factory.ts?raw';
import tsAdapter from './examples/patterns/legacy-task-adapter.ts?raw';
import tsStrategy from './examples/patterns/task-sort-strategy.ts?raw';
import type { Lesson } from './types';

export const patternsAcrossLanguages: Lesson = {
  slug: 'patterns-across-languages',
  title: 'Patterns from TypeScript to Java',
  category: 'Design patterns',
  description: 'Bring your frontend experience to Java. Compare a reader factory, an adapter, and a sorting strategy across both languages.',
  review: [
    { slug: 'factory-pattern', section: 'factory-method', concept: 'Factory Method', explanation: 'A simple factory chooses an implementation in one place. Factory Method lets each subclass choose the object used by a shared workflow.' },
    { slug: 'behavioral-patterns-collaboration', section: 'observer', concept: 'Observer', explanation: 'Connect the event listeners you use on the frontend to Java callbacks that react when a task is completed.' },
    { slug: 'creational-patterns', section: 'builder', concept: 'Builder', explanation: 'Learn why a Java builder can help when you would pass a named options object in TypeScript.' },
    { slug: 'dependency-injection-and-singleton', section: 'singleton-scope', concept: 'Singleton and shared scope', explanation: 'Compare a Java enum singleton with how Spring provides one bean instance per definition in a container.' },
  ],
  examples: [
    {
      id: 'compare-factories',
      title: 'Choose a task reader with a simple factory',
      description: 'A single function or method chooses a mock or demo implementation. Both callers get the same reader contract, similar to how the React tracker chooses a client.',
      files: [
        { filename: 'task-reader-factory.ts', source: tsFactory },
        { filename: 'TaskReaderFactory.java', source: javaFactory },
      ],
      commands: '# TypeScript\nnpx tsc --strict --target ES2022 task-reader-factory.ts\nnode task-reader-factory.js\n\n# Java\njavac TaskReaderFactory.java\njava TaskReaderFactory',
      output: 'Sample task\nReview Java',
      note: 'Each language prints these two lines. TypeScript’s string union limits the choices at compile time. The Java example accepts a String and rejects unknown values at runtime. A Java enum can restrict the call sites too.',
    },
    {
      id: 'compare-adapters',
      title: 'Wrap a legacy task reader with an Adapter',
      description: 'The legacy service exposes readTaskLabel(). Both adapters translate the call so the rest of the app can use title().',
      files: [
        { filename: 'legacy-task-adapter.ts', source: tsAdapter },
        { filename: 'LegacyTaskAdapter.java', source: javaAdapter },
      ],
      commands: '# TypeScript\nnpx tsc --strict --target ES2022 legacy-task-adapter.ts\nnode legacy-task-adapter.js\n\n# Java\njavac LegacyTaskAdapter.java\njava LegacyTaskAdapter',
      output: 'Review Java',
      note: 'The TypeScript object satisfies TaskReader because its shape matches. The Java record explicitly implements TaskReader. Both keep the legacy method name inside the adapter.',
    },
    {
      id: 'compare-strategies',
      title: 'Swap a sorting rule with Strategy',
      description: 'Find the first task using either its title or its estimated time. The function that finds the first task stays the same when you change the comparison rule.',
      files: [
        { filename: 'task-sort-strategy.ts', source: tsStrategy },
        { filename: 'TaskSortStrategy.java', source: javaStrategy },
      ],
      commands: '# TypeScript\nnpx tsc --strict --target ES2022 task-sort-strategy.ts\nnode task-sort-strategy.js\n\n# Java\njavac TaskSortStrategy.java\njava TaskSortStrategy',
      output: 'Build sample\nReview notes',
      note: 'The TypeScript strategy is a function type. Java already defines the Comparator interface, which can be supplied with a lambda or built from a method reference. A separate strategy class is useful when a comparison needs its own state or dependencies.',
    },
  ],
};
