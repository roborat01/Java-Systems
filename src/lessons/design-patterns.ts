import constructorInjection from './examples/ConstructorInjection.java?raw';
import singleton from './examples/ApplicationSingleton.java?raw';
import taskReaderFactory from './examples/TaskReaderFactory.java?raw';
import factoryMethod from './examples/MessageFactoryMethod.java?raw';
import { javaExample } from './java-example';
import { patternGuides } from './pattern-guides';
import type { Lesson } from './types';

export const dependencyInjection: Lesson = {
  slug: 'dependency-injection',
  title: 'Dependency injection',
  category: 'Design patterns',
  description: 'Pass dependencies into an object explicitly so callers or frameworks can supply the implementation.',
  review: [
    { slug: 'singleton', section: 'singleton-scope', concept: 'Singleton and container scope', explanation: 'See how containers can supply the same service to several callers.' },
  ],
  examples: [
    javaExample(
      'constructor-injection',
      'Supply a dependency through the constructor',
      'TaskPage accepts a TaskReader through its constructor. The page can render either reader while keeping the same rendering code.',
      { filename: 'ConstructorInjection.java', source: constructorInjection },
      'Next task: Review Java\nNext task: Check the database',
      'This is manual dependency injection. In Spring Boot, the container supplies the service to the controller constructor. In Quarkus, CDI supplies the configured value through the @Inject constructor.',
    ),
  ],
};

export const singletonPattern: Lesson = {
  slug: 'singleton',
  title: 'Singleton',
  category: 'Creational patterns',
  description: 'Understand when an object is shared and how Java and Spring define its lifetime.',
  patternGuide: patternGuides.singleton,
  review: [
    { slug: 'dependency-injection', section: 'constructor-injection', concept: 'Inject a shared service', explanation: 'Use constructor injection to give callers access to a shared service.' },
  ],
  examples: [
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
  title: 'Simple factory',
  category: 'Creational patterns',
  description: 'Centralize the choice of which implementation to create behind a common interface.',
  patternGuide: patternGuides['simple-factory'],
  review: [
    { slug: 'patterns-across-languages', section: 'compare-factories', concept: 'Factory in TypeScript and Java', explanation: 'Run the same mock and demo reader selection in both languages.' },
    { slug: 'factory-method', section: 'factory-method', concept: 'Factory Method', explanation: 'In this classic pattern, the subclass supplies a product in a shared workflow.' },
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
  ],
};

export const factoryMethodPattern: Lesson = {
  slug: 'factory-method',
  title: 'Factory Method',
  category: 'Creational patterns',
  description: 'Let subclasses choose the product that a shared workflow needs.',
  patternGuide: patternGuides['factory-method'],
  review: [
    { slug: 'factory-pattern', section: 'simple-factory', concept: 'Simple factory', explanation: 'Compare the subclass hook with a static factory that chooses a reader based on configuration.' },
    { slug: 'template-method', section: 'template-method', concept: 'Template Method', explanation: 'Follow a related pattern where a shared workflow delegates customizable steps.' },
  ],
  examples: [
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
