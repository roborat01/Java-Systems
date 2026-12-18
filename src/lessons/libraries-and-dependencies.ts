import plainPom from '../../examples/task-api/pom.xml?raw';
import springPom from '../../examples/task-api-postgres/pom.xml?raw';
import quarkusPom from '../../examples/task-read-quarkus/pom.xml?raw';
import type { Lesson } from './types';

export const librariesAndDependencies: Lesson = {
  slug: 'libraries-and-dependencies',
  title: 'Libraries and dependencies',
  category: 'Java tooling',
  description: 'Read a Maven POM, see which libraries Maven resolves, and compare explicit versions with Spring Boot and Quarkus version management.',
  review: [
    { slug: 'maven-and-junit', section: 'maven-setup', concept: 'Maven and JUnit', explanation: 'Build the task model and run JUnit as a test dependency before inspecting a larger project.' },
  ],
  examples: [
    {
      id: 'direct-and-transitive',
      title: 'Trace Jackson and JUnit in plain Java',
      description: 'The plain Java API calls Jackson to read and write JSON. Its POM declares Jackson Databind and JUnit directly. Inspect the tree to see Jackson’s transitive libraries and check how Maven marks the JUnit dependency.',
      files: [{ filename: 'pom.xml', source: plainPom }],
      commands: 'mvn dependency:tree "-Dincludes=com.fasterxml.jackson.core:*,org.junit.jupiter:junit-jupiter"',
      output: '+- com.fasterxml.jackson.core:jackson-databind:jar:…:compile\n|  +- com.fasterxml.jackson.core:jackson-annotations:jar:…:compile\n|  \\- com.fasterxml.jackson.core:jackson-core:jar:…:compile\n\\- org.junit.jupiter:junit-jupiter:jar:…:test',
      note: 'The tree excerpt omits versions. The default compile scope makes Jackson available to production code and at runtime. The test scope keeps JUnit on the test classpath. Declare libraries your own code calls directly so future changes to other libraries do not remove them unexpectedly.',
      runIn: { slug: 'react-and-plain-java', section: 'local-setup', label: 'Download and extract the plain Java backend' },
    },
    {
      id: 'spring-managed-versions',
      title: 'Read a Spring Boot starter and a runtime dependency',
      description: 'The persistent API inherits a Spring Boot parent POM. Its web starter pulls in a group of dependencies. The PostgreSQL driver is separately declared with runtime scope so the packaged app can connect to the database.',
      files: [{ filename: 'pom.xml', source: springPom }],
      commands: 'mvn dependency:tree "-Dincludes=org.springframework.boot:spring-boot-starter-webmvc,org.postgresql:postgresql"',
      output: '+- org.springframework.boot:spring-boot-starter-webmvc:jar:…:compile\n\\- org.postgresql:postgresql:jar:…:runtime',
      note: 'The parent manages the versions of both artifacts, so the dependency declarations can omit them. Running dependency:tree resolves the Java libraries and needs no running PostgreSQL server.',
      runIn: { slug: 'postgres-and-production', section: 'postgres-setup', label: 'Download and extract the PostgreSQL backend' },
    },
    {
      id: 'quarkus-bom',
      title: 'Resolve a Quarkus dependency with a BOM',
      description: 'The Quarkus POM imports a bill of materials (BOM) under dependencyManagement. The dependencies section selects the REST Jackson extension. Check the version Maven resolves for that extension.',
      files: [{ filename: 'pom.xml', source: quarkusPom }],
      commands: 'mvn dependency:tree "-Dincludes=io.quarkus:quarkus-rest-jackson"',
      output: '\\- io.quarkus:quarkus-rest-jackson:jar:…:compile',
      note: 'The BOM supplies a compatible version for the extension. Importing it keeps versions aligned, and listing the extension under dependencies adds it to the project.',
      runIn: { slug: 'react-and-quarkus', section: 'react-quarkus-setup', label: 'Download and extract the Quarkus task reader' },
    },
  ],
};
