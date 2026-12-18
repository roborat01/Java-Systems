import override from './examples/AnnotationOverride.java?raw';
import runtime from './examples/RuntimeAnnotation.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

export const javaAnnotations: Lesson = {
  slug: 'java-annotations',
  title: 'Java annotations',
  category: 'Core Java',
  description: 'Read the metadata behind @Override, @Test, and @Entity. Define your own annotation and inspect it at runtime.',
  review: [
    { slug: 'interfaces-and-inheritance', concept: 'Interfaces and overriding', explanation: 'Use @Override to ask the compiler to check that a method implements or overrides an inherited method.' },
    { slug: 'maven-and-junit', section: 'test-completion', concept: 'JUnit @Test', explanation: 'JUnit reads the annotation to discover test methods.' },
    { slug: 'database-relationships-and-jpa', section: 'map-session-account', concept: 'JPA relationship annotations', explanation: 'Hibernate reads @ManyToOne and @JoinColumn to map the session’s account field to a foreign key.' },
  ],
  examples: [
    javaExample(
      'check-an-override',
      'Ask the compiler to check an override',
      'DemoReader provides the title() method required by TaskReader. @Override lets the compiler catch a method that was intended to override or implement an inherited method but does not match its declaration.',
      { filename: 'AnnotationOverride.java', source: override },
      'Review Java',
      'Try adding a second method named title(int index) with @Override. The compiler reports that it does not override an inherited method. Remove the extra method to run again.',
    ),
    javaExample(
      'read-runtime-metadata',
      'Read a custom annotation with reflection',
      'Declare @LessonLabel with @interface. @Target limits it to methods and @Retention(RUNTIME) makes its value available through reflection. main() reads the label and calls the method separately.',
      { filename: 'RuntimeAnnotation.java', source: runtime },
      'Lesson: Inventory\nOpening inventory',
      'An annotation supplies metadata. In this example your program reads it. Frameworks can read their own annotations for routing, tests, persistence, or transactions.',
    ),
  ],
};
