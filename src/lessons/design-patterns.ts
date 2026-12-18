import constructorInjection from './examples/ConstructorInjection.java?raw';
import singleton from './examples/ApplicationSingleton.java?raw';
import taskReaderFactory from './examples/TaskReaderFactory.java?raw';
import factoryMethod from './examples/MessageFactoryMethod.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

export const dependencyInjection: Lesson = {
  slug: 'dependency-injection-and-singleton',
  title: 'Dependency injection and singleton scope',
  category: 'Design patterns',
  description: 'Pass dependencies into an object explicitly and decide when an instance should be shared.',
  examples: [
    javaExample(
      'constructor-injection',
      'Supply a dependency through the constructor',
      'TaskPage accepts a TaskReader through its constructor. The page can render either reader while keeping the same rendering code.',
      { filename: 'ConstructorInjection.java', source: constructorInjection },
      'Next task: Review Java\nNext task: Check the database',
      'This is manual dependency injection. In Spring Boot, the container supplies the service to the controller constructor. In Quarkus, CDI supplies the configured value through the @Inject constructor.',
    ),
    javaExample(
      'singleton-scope',
      'Compare a Singleton with container scope',
      'The enum exposes one Settings.INSTANCE for this class loader. Both variables point to that same object.',
      { filename: 'ApplicationSingleton.java', source: singleton },
      'true\nJava Systems',
      'Spring’s default singleton scope shares one instance per bean definition per container. The in-memory Spring task service uses that scope. The enum demonstrates the Singleton pattern itself. A shared mutable service still needs thread-safe access to its state.',
    ),
  ],
};

export const factoryPattern: Lesson = {
  slug: 'factory-pattern',
  title: 'Factory pattern',
  category: 'Design patterns',
  description: 'Centralize object creation behind an interface, then compare a simple factory with Factory Method.',
  review: [
    { slug: 'patterns-across-languages', section: 'compare-factories', concept: 'Factory in TypeScript and Java', explanation: 'Run the same mock and demo reader selection in both languages.' },
  ],
  examples: [
    javaExample(
      'simple-factory',
      'Choose an implementation in one place',
      'The static create method picks a reader for the requested mode and returns it through the same interface.',
      { filename: 'TaskReaderFactory.java', source: taskReaderFactory },
      'Sample task\nReview Java',
      'A simple factory suits the place where an app chooses mock or API clients. The React tracker already calls two factory functions at startup. A direct constructor is enough when the app has one straightforward implementation.',
    ),
    javaExample(
      'factory-method',
      'Let subclasses choose what to create',
      'Page owns the render flow. Its subclasses implement createMessage() to supply the message used in that flow.',
      { filename: 'MessageFactoryMethod.java', source: factoryMethod },
      'Page: Booking confirmed\nPage: Task complete',
      'This is the Factory Method pattern. The subclass supplies the object used by the base class. The course apps use direct construction, factory functions, and dependency injection for their current requirements.',
    ),
  ],
};
