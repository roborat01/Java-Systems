import task from '../../examples/task-model/src/main/java/dev/javasystems/task/Task.java?raw';
import completionTest from '../../examples/task-model/src/test/java/dev/javasystems/task/TaskCompletionTest.java?raw';
import titleTest from '../../examples/task-model/src/test/java/dev/javasystems/task/TaskTitleTest.java?raw';
import type { Lesson } from './types';

export const mavenAndJUnit: Lesson = {
  slug: 'maven-and-junit',
  title: 'Maven and JUnit',
  category: 'Java tooling',
  description: 'Build a small Java project and verify its task rules with unit tests.',
  review: [
    { slug: 'java-annotations', section: 'read-runtime-metadata', concept: 'How annotations work', explanation: 'Read a custom annotation at runtime to see how tools can inspect metadata such as @Test.' },
    { slug: 'libraries-and-dependencies', section: 'direct-and-transitive', concept: 'Dependencies and scopes', explanation: 'Compare JUnit’s test scope with the Jackson libraries the task API needs to run.' },
  ],
  examples: [
    {
      id: 'test-completion',
      title: 'Test the completion state',
      description: 'The task starts incomplete and changes state through markComplete(). The test checks the public behavior before and after the call.',
      files: [
        { filename: 'Task.java', source: task },
        { filename: 'TaskCompletionTest.java', source: completionTest },
      ],
      commands: 'mvn "-Dtest=TaskCompletionTest" test',
      output: 'Tests run: 1, Failures: 0, Errors: 0, Skipped: 0',
      note: 'JUnit finds the method through @Test. The two assertions verify the default state and the state after completion.',
    },
    {
      id: 'test-validation',
      title: 'Test title validation',
      description: 'Check that an ordinary title is normalized and that the constructor rejects blank and missing titles.',
      files: [{ filename: 'TaskTitleTest.java', source: titleTest }],
      commands: 'mvn "-Dtest=TaskTitleTest" test',
      output: 'Tests run: 3, Failures: 0, Errors: 0, Skipped: 0',
      note: 'assertThrows runs the lambda and checks for the specified exception type. Run mvn test to execute both test classes together.',
    },
  ],
};
