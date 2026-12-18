import product from './examples/PackagedProduct.java?raw';
import report from './examples/PackageReport.java?raw';
import packageCheck from './examples/InventoryPackageCheck.java?raw';
import debugInventory from './examples/DebugInventory.java?raw';
import productEquality from './examples/ProductEquality.java?raw';
import immutableKey from './examples/ImmutableProductKey.java?raw';
import optionalInventory from './examples/OptionalInventory.java?raw';
import optionalOrThrow from './examples/OptionalOrThrow.java?raw';
import genericSelection from './examples/GenericSelection.java?raw';
import inventoryStreams from './examples/InventoryStreams.java?raw';
import { javaExample } from './java-example';
import type { Lesson } from './types';

export const packagesAndAccess: Lesson = {
  slug: 'packages-and-access',
  title: 'Packages, imports, and access',
  category: 'Core Java',
  description: 'Find a class by its package and decide which operations other parts of the application can call.',
  review: [
    { slug: 'classes-and-objects', concept: 'Classes and encapsulation', explanation: 'Use a public operation to expose behavior while keeping its implementation behind the class boundary.' },
  ],
  examples: [
    {
      id: 'use-an-import',
      title: 'Use a class from another package',
      description: 'PackageReport imports the public PackagedProduct record. The package declaration gives the class a qualified name, and the import lets the caller use its short name.',
      files: [{ filename: 'PackagedProduct.java', source: product }, { filename: 'PackageReport.java', source: report }],
      commands: 'javac -d . PackagedProduct.java PackageReport.java\njava -cp . lessons.reporting.PackageReport',
      output: 'LAMP low stock: true',
      note: 'Save both files in one scratch folder for the command. Maven projects normally put a file under its package directory inside src/main/java. The -d option builds the matching package folders for the compiled classes.',
    },
    {
      id: 'package-private',
      title: 'Keep a helper inside its package',
      description: 'InventoryPackageCheck shares a package with PackagedProduct and can call threshold(). This method has package-private access because it has no access modifier.',
      files: [{ filename: 'InventoryPackageCheck.java', source: packageCheck }],
      commands: 'javac -d . PackagedProduct.java InventoryPackageCheck.java\njava -cp . lessons.inventory.InventoryPackageCheck',
      output: 'Internal threshold: 5',
      note: 'Keep PackagedProduct.java from the first example. Public members can be called from outside the package, private members stay within their declaring class and its nest, and protected members also allow subclass access under Java’s protected-access rules.',
    },
  ],
};

export const debuggingJava: Lesson = {
  slug: 'debugging-java',
  title: 'Debugging Java in VS Code',
  category: 'Core Java',
  description: 'Pause at a breakpoint, inspect a variable, and read a stack trace in a small inventory program.',
  review: [
    { slug: 'exceptions-and-validation', concept: 'Exceptions and validation', explanation: 'Follow a failed request from its exception back to the input that triggered it.' },
    { slug: 'inventory-and-spring-boot', section: 'inventory-product-repository', concept: 'Debug the inventory backend', explanation: 'Use the same breakpoint workflow in the controller and service when opening a product in React.' },
  ],
  examples: [
    javaExample(
      'inspect-a-breakpoint', 'Stop after calculating the remaining stock',
      'Open DebugInventory.java in VS Code with the Extension Pack for Java. Set a breakpoint on the if statement and choose Debug above main(). In Variables, inspect quantity, requested, and result. Use Continue to finish.',
      { filename: 'DebugInventory.java', source: debugInventory },
      'Remaining: 4',
      'Step Into enters a method call. Step Over runs the current line and stops at the next one. The terminal commands below reproduce the same result without launching the debugger.',
    ),
    {
      id: 'read-a-stack-trace',
      title: 'Find the first application frame',
      description: 'Run the same file with a request for eight units. Start with the exception message, then read the first frame from your code. It points to remaining(); the next frame shows that main() called it.',
      files: [],
      commands: 'java DebugInventory 8',
      output: 'Exception in thread "main" java.lang.IllegalArgumentException: Requested more than is in stock.',
      note: 'Compile the first example before running this command. The command intentionally exits with an error. The rest of the output shows source filenames and line numbers, which can change when you edit the file.',
    },
  ],
};

export const optionalAndMissingValues: Lesson = {
  slug: 'optional-and-missing-values',
  title: 'Null, Optional, and missing values',
  category: 'Core Java',
  description: 'Handle an absent lookup result and distinguish a missing product from a product with zero stock.',
  review: [
    { slug: 'arrays-and-collections', concept: 'Look up values in a map', explanation: 'Map.get() can return null when a key is absent. A method returning Optional makes the missing case visible to callers.' },
  ],
  examples: [
    javaExample(
      'lookup-with-optional', 'Return an Optional from a lookup',
      'Convert the map result with Optional.ofNullable(). Use map() to read a product name when present and orElse() to supply a display value.',
      { filename: 'OptionalInventory.java', source: optionalInventory },
      'LAMP: Desk lamp\nHUB: Product missing',
      'Return Optional.empty() for an absent result. An Optional return value gives the caller a choice about how to handle that case.',
    ),
    javaExample(
      'empty-versus-zero', 'Keep zero separate from missing',
      'An existing product can have zero units. Throw when the lookup finds no product. The Spring Boot inventory similarly turns an absent repository lookup into a 404.',
      { filename: 'OptionalOrThrow.java', source: optionalOrThrow },
      'LAMP stock: 0\nUnknown SKU: HUB',
      'Use orElseThrow() at a boundary where the operation needs a value to continue.',
    ),
  ],
};

export const equalityAndHashing: Lesson = {
  slug: 'equality-and-hashing',
  title: 'Equality, hashing, and collections',
  category: 'Object-oriented Java',
  description: 'Compare object references and logical values, then choose stable keys for maps and sets.',
  review: [
    { slug: 'records-and-immutability', concept: 'Records and immutability', explanation: 'Records generate equality and hashing from their components. Choose components that stay stable while a value acts as a key.' },
  ],
  examples: [
    javaExample(
      'compare-values', 'Compare two product keys',
      'Two ProductKey records contain the same SKU. Examine their reference identity, value equality, and set membership.',
      { filename: 'ProductEquality.java', source: productEquality },
      'Same reference: false\nEqual values: true\nEqual hashes: true\nUnique keys: 1',
      'Equal objects must have the same hash code. Different objects can share a hash code, and the collection still uses equality to tell them apart.',
    ),
    javaExample(
      'keep-map-keys-stable', 'Update stock without changing the key',
      'Use a record containing an immutable SKU as the key. Put the changing quantity in the map value. An equal key finds and replaces the existing entry.',
      { filename: 'ImmutableProductKey.java', source: immutableKey },
      'Rows: 1\nUpdated quantity: 9',
      'If an object’s equality or hash can change after insertion, hash-based lookups may no longer find it. Design the key around a stable identity.',
    ),
  ],
};

export const genericsAndStreams: Lesson = {
  slug: 'generics-lambdas-and-streams',
  title: 'Generics, lambdas, and streams',
  category: 'Core Java',
  description: 'Reuse a typed helper, pass a rule as a lambda, and read an inventory stream one step at a time.',
  review: [
    { slug: 'strategy', concept: 'Strategy', explanation: 'Passing a predicate or comparator lets callers supply the rule the operation uses.' },
  ],
  examples: [
    javaExample(
      'generic-helper', 'Reuse a typed loop with a lambda',
      'firstMatching works with more than one item type. T connects the list element to the return value, while a Predicate supplies the test.',
      { filename: 'GenericSelection.java', source: genericSelection },
      '3\nHUB',
      'Predicate<? super T> lets the helper accept a predicate for T or a wider input type. Start with the two call sites, then follow how Java infers T.',
    ),
    javaExample(
      'stream-pipeline', 'Filter, sort, and summarize products',
      'Read the pipeline in order. Keep low-stock products, sort them by quantity, convert them to SKUs, and collect the result. A second pipeline sums quantities.',
      { filename: 'InventoryStreams.java', source: inventoryStreams },
      'Low stock: [BOOK, LAMP]\nTotal units: 12',
      'toList() and sum() trigger their pipelines. Use a plain loop for workflows that are easier to follow with branching or several independent effects.',
    ),
  ],
};
