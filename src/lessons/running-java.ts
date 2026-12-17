import greet from './examples/Greet.java?raw';
import helloWorld from './examples/HelloWorld.java?raw';

export const lessonPath = '/lessons/running-java';

export const examples = [
  {
    id: 'hello-world',
    title: 'Print a message',
    description: 'Save this program as HelloWorld.java. Java starts in the main method, and println writes a line to the terminal.',
    filename: 'HelloWorld.java',
    source: helloWorld.trimEnd(),
    commands: 'javac HelloWorld.java\njava HelloWorld',
    output: 'Hello, Java!',
    note: 'Run both commands in the directory containing HelloWorld.java. The first creates HelloWorld.class. The second uses the class name to run it.',
  },
  {
    id: 'command-line-arguments',
    title: 'Read a command-line argument',
    description: 'Save this program as Greet.java. The launcher places the values after the class name into args. The first value is args[0].',
    filename: 'Greet.java',
    source: greet.trimEnd(),
    commands: 'javac Greet.java\njava Greet Maya',
    output: 'Hello, Maya!',
    note: 'Try java Greet with no argument to see the usage message, or put a full name in quotes to pass it as a single argument.',
  },
];

export const upcomingTopics = [
  'Variables and types',
  'Conditionals and loops',
  'Methods and scope',
  'Arrays and collections',
  'Classes and objects',
];
