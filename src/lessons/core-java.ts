import TaskTypes from './examples/TaskTypes.java?raw';
import TaskTitle from './examples/TaskTitle.java?raw';
import TaskStatus from './examples/TaskStatus.java?raw';
import RepeatReminder from './examples/RepeatReminder.java?raw';
import TaskLabel from './examples/TaskLabel.java?raw';
import RemainingTasks from './examples/RemainingTasks.java?raw';
import TaskSequence from './examples/TaskSequence.java?raw';
import TaskLookup from './examples/TaskLookup.java?raw';
import ReadTaskId from './examples/ReadTaskId.java?raw';
import ValidateTitle from './examples/ValidateTitle.java?raw';
import TaskObjects from './examples/TaskObjects.java?raw';
import TaskLifecycle from './examples/TaskLifecycle.java?raw';
import TaskNotifiers from './examples/TaskNotifiers.java?raw';
import TaskReminders from './examples/TaskReminders.java?raw';
import TaskViews from './examples/TaskViews.java?raw';
import TaskTags from './examples/TaskTags.java?raw';
import type { Example, Lesson } from './types';

function javaExample(
  id: string,
  title: string,
  description: string,
  file: Example['files'][number],
  output: string,
  note: string,
): Example {
  const className = file.filename.replace(/\.java$/, '');
  return {
    id,
    title,
    description,
    files: [file],
    commands: `javac ${file.filename}\njava ${className}`,
    output,
    note,
  };
}

export const coreJavaLessons: Lesson[] = [
  {
    slug: "variables-and-types",
    title: "Variables and types",
    category: "Core Java",
    description: "Store task data with primitive types and use String methods to clean up input.",
    examples: [
      javaExample(
        "task-values",
        "Store task values",
        "Use int for the ID, double for hours, boolean for completion, and String for the task title.",
        { filename: "TaskTypes.java", source: TaskTypes },
        "7: Review Java\nHours: 1.5\nComplete: false",
        "TypeScript uses number for integers and decimals. Java distinguishes int from double, so the declared type affects which values a variable can store.",
      ),
      javaExample(
        "task-title",
        "Normalize and compare a title",
        "Call strip() to remove surrounding whitespace, then check whether the cleaned title has the expected text.",
        { filename: "TaskTitle.java", source: TaskTitle },
        "Review Java\ntrue",
        "Strings are immutable. strip() returns the cleaned text, and equals() compares the contents. The == operator checks whether two String references point to the same object.",
      ),
    ],
  },
  {
    slug: "conditionals-and-loops",
    title: "Conditionals and loops",
    category: "Core Java",
    description: "Choose a branch based on a task’s status and repeat an action a fixed number of times.",
    examples: [
      javaExample(
        "status-label",
        "Choose a status label",
        "A switch expression maps an internal status to a label. An if statement decides whether to print an extra message.",
        { filename: "TaskStatus.java", source: TaskStatus },
        "Keep this task visible.\nIn progress",
        "A switch expression produces a value. Here the default branch gives unknown statuses a label. Try changing the status to \"done\".",
      ),
      javaExample(
        "reminders",
        "Repeat a reminder",
        "A for loop starts at day one, runs while the day is at most three, and increments the day after each print.",
        { filename: "RepeatReminder.java", source: RepeatReminder },
        "Reminder for day 1\nReminder for day 2\nReminder for day 3",
        "day belongs to the loop’s scope. The loop ends when day reaches four and the condition becomes false.",
      ),
    ],
  },
  {
    slug: "methods-and-scope",
    title: "Methods and scope",
    category: "Core Java",
    description: "Give an operation a name, pass in data, and use the value it returns.",
    examples: [
      javaExample(
        "task-label",
        "Return a task label",
        "The label method takes an integer and a String, then returns the formatted text to its caller.",
        { filename: "TaskLabel.java", source: TaskLabel },
        "#7 Review Java\nReview Java",
        "Like a local variable in a TypeScript function, prefix is only visible inside its method. The title parameter belongs to label, and main keeps its own title variable.",
      ),
      javaExample(
        "remaining-tasks",
        "Separate calculations from output",
        "One method calculates how many tasks are left. A second checks whether any work remains.",
        { filename: "RemainingTasks.java", source: RemainingTasks },
        "Remaining: 3\nAll done: false",
        "The return types tell callers what they can use next. These static methods can be called from main without creating an object.",
      ),
    ],
  },
  {
    slug: "arrays-and-collections",
    title: "Arrays and collections",
    category: "Core Java",
    description: "Use an array for a fixed number of items, a list for a growing sequence, and keyed collections for lookups.",
    examples: [
      javaExample(
        "task-sequence",
        "Grow a list of tasks",
        "Copy starter values from a fixed-length array into an ArrayList and append another task.",
        { filename: "TaskSequence.java", source: TaskSequence },
        "2\nRead about arrays\nWrite a loop\nTry a list",
        "A Java array has a fixed length. List<String> uses a generic type argument to describe its elements, and ArrayList lets the list grow.",
      ),
      javaExample(
        "task-lookup",
        "Look up a task by ID",
        "Use a map to retrieve a title by key and a set to check whether that ID is complete.",
        { filename: "TaskLookup.java", source: TaskLookup },
        "Review Java\nComplete: false",
        "Map<Integer, String> describes the key and value types. Integer is the object type for int values in a generic collection. Try changing id to 9 to see the fallback.",
      ),
    ],
  },
  {
    slug: "exceptions-and-validation",
    title: "Exceptions and validation",
    category: "Core Java",
    description: "Handle input that cannot be parsed and explain why a value fails a business rule.",
    examples: [
      javaExample(
        "parse-task-id",
        "Handle an invalid task ID",
        "Integer.parseInt tries to turn text into a whole number. The catch block gives the user a message when that conversion fails.",
        { filename: "ReadTaskId.java", source: ReadTaskId },
        "Enter a whole number for the task ID.",
        "Catch the specific exception you can handle. Set input to \"7\" to see execution follow the success path.",
      ),
      javaExample(
        "validate-title",
        "Reject a blank title",
        "normalizeTitle rejects a missing or blank title by throwing an IllegalArgumentException. The caller decides how to report it.",
        { filename: "ValidateTitle.java", source: ValidateTitle },
        "A task title is required.",
        "The left side of || checks for null before Java can call isBlank() on the title. A valid title is returned with surrounding whitespace removed.",
      ),
    ],
  },
  {
    slug: "classes-and-objects",
    title: "Classes and objects",
    category: "Object-oriented Java",
    description: "Build a task object with a constructor and control how its state changes.",
    examples: [
      javaExample(
        "task-objects",
        "Create two task objects",
        "Define a Task class, create two instances with new, and read the title of each.",
        { filename: "TaskObjects.java", source: TaskObjects },
        "Review Java\nRead about methods",
        "The constructor sets a separate title for each instance. private limits direct access to the field, and final means the field can only be assigned once.",
      ),
      javaExample(
        "task-lifecycle",
        "Control a state change",
        "Keep completion private and expose markComplete() as the operation that changes it.",
        { filename: "TaskLifecycle.java", source: TaskLifecycle },
        "Complete: false\nComplete: true",
        "A caller reads completion through isComplete() and changes it through a named operation. Encapsulation gives the class one place to enforce rules about changes.",
      ),
    ],
  },
  {
    slug: "interfaces-and-inheritance",
    title: "Interfaces and inheritance",
    category: "Object-oriented Java",
    description: "Compose behavior through an interface and see how subclasses override a method.",
    examples: [
      javaExample(
        "compose-notifier",
        "Compose a notifier",
        "Pass a Notifier into TaskCompletion. The same caller works with a console notice or a log message.",
        { filename: "TaskNotifiers.java", source: TaskNotifiers },
        "Completed: Review Java\nLOG task_completed Review Java",
        "The interface describes what the caller can use. TaskCompletion holds a notifier as a field, and Java dispatches send() to the implementation held by that field.",
      ),
      javaExample(
        "override-reminder",
        "Override an inherited method",
        "UrgentReminder extends Reminder and customizes message(). Both objects are held in variables declared as Reminder.",
        { filename: "TaskReminders.java", source: TaskReminders },
        "Reminder: Review Java\nUrgent! Reminder: Submit task",
        "Java calls the override based on the actual object. This is polymorphism. Use inheritance when the specialized object can meet the expectations of the base type.",
      ),
    ],
  },
  {
    slug: "records-and-immutability",
    title: "Records and immutability",
    category: "Object-oriented Java",
    description: "Represent a snapshot of a task and keep its contents stable after creation.",
    examples: [
      javaExample(
        "task-views",
        "Represent a task snapshot",
        "A TaskView record stores an ID, title, and completion flag. Create a new value to represent the task after completion.",
        { filename: "TaskViews.java", source: TaskViews },
        "Review Java\nBefore: false\nAfter: true\ntrue",
        "Java supplies accessors such as title() and an equals() method that compares the components. The new record leaves the earlier snapshot intact.",
      ),
      javaExample(
        "task-tags",
        "Keep a list stable",
        "Copy the list of tags in a compact record constructor, then modify the original list.",
        { filename: "TaskTags.java", source: TaskTags },
        "[java, frontend]\n[java]",
        "A component can refer to a mutable object. List.copyOf makes an unmodifiable list of the current elements. These elements are strings, which are themselves immutable.",
      ),
    ],
  },
];
