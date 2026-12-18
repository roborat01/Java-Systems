import { createRoot } from 'react-dom/client';
import { Fragment, useEffect, useState } from 'react';
import { Appearance } from './Appearance';
import { BrandMark } from './BrandMark';
import type { highlightCode } from './highlight-code';
import { groupLessons, lessonGroups, lessonPath, lessons, movedPatternPath } from './lessons/catalog';
import type { LessonGroup } from './lessons/catalog';
import type { Lesson as LessonContent } from './lessons/types';
import './styles.css';

function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('failed');
    }
  }

  return (
    <>
      <button className="copy-button" type="button" onClick={copy} aria-label={`Copy ${label}`}>
        <span className="copy-icon" aria-hidden="true" />
        {status === 'copied' ? 'Copied' : 'Copy'}
      </button>
      <span className={status === 'failed' ? 'copy-error' : 'sr-only'} role="status">
        {status === 'copied' && `${label} copied to clipboard.`}
        {status === 'failed' && 'Select the code to copy it manually.'}
      </span>
    </>
  );
}

function CodeSource({ source, label, language }: { source: string; label: string; language?: string }) {
  const [tokens, setTokens] = useState<ReturnType<typeof highlightCode>>(null);

  useEffect(() => {
    let active = true;
    import('./highlight-code')
      .then(({ highlightCode }) => {
        if (active) setTokens(highlightCode(source, label, language));
      })
      .catch(() => {
        // Keep the source readable and copyable if highlighting is unavailable.
      });
    return () => { active = false; };
  }, [source, label, language]);

  return tokens ? tokens.map((line, index) => (
    <Fragment key={index}>
      {index > 0 && '\n'}
      {line.map(({ content, color }, tokenIndex) => (
        <span key={tokenIndex} style={{ color }}>{content}</span>
      ))}
    </Fragment>
  )) : source;
}

function CodePanel({ label, value, language }: { label: string; value: string; language?: string }) {
  return (
    <div className="code-panel">
      <div className="code-bar">
        <span>{label}</span>
        <CopyButton value={value} label={label === 'Terminal' ? 'terminal commands' : label} />
      </div>
      <pre tabIndex={0} aria-label={label}>
        <code><CodeSource key={value} source={value} label={label} language={language} /></code>
      </pre>
    </div>
  );
}

function groupIsOpen(id: string) {
  try {
    return localStorage.getItem(`java-systems-group-${id}`) === 'open';
  } catch {
    return false;
  }
}

function TopicGroup({ group, currentSlug }: { group: LessonGroup; currentSlug?: string }) {
  const [open, setOpen] = useState(() =>
    groupLessons(group).some(({ slug }) => slug === currentSlug) || groupIsOpen(group.id),
  );

  return (
    <details
      className="topic-group"
      open={open}
      onToggle={event => {
        if (event.target !== event.currentTarget) return;
        const isOpen = event.currentTarget.open;
        if (isOpen === open) return;
        setOpen(isOpen);
        try {
          localStorage.setItem(`java-systems-group-${group.id}`, isOpen ? 'open' : 'closed');
        } catch {
          // Topics can still be toggled when storage is unavailable.
        }
      }}
    >
      <summary>{group.title}</summary>
      <ul className="lesson-links">
        {group.items.map(item => 'items' in item ? (
          <li className="topic-subgroup" key={item.id}>
            <TopicGroup group={item} currentSlug={currentSlug} />
          </li>
        ) : (
          <li key={item.slug}>
            <a href={lessonPath(item.slug)} aria-current={item.slug === currentSlug ? 'page' : undefined}>
              <span className="topic-marker" aria-hidden="true" />
              {item.title}
            </a>
          </li>
        ))}
      </ul>
    </details>
  );
}

function TopicList({ currentSlug, open, onToggle }: { currentSlug?: string; open: boolean; onToggle: () => void }) {
  return (
    <aside className="curriculum" id="topics" tabIndex={-1} data-open={open}>
      <button className="topics-toggle" type="button" aria-expanded={open} aria-controls="topics-menu" onClick={onToggle}>
        Topics
      </button>
      <nav id="topics-menu" aria-labelledby="topics-heading">
        <h2 id="topics-heading">Topics</h2>
        {lessonGroups.map(group => (
          <TopicGroup key={group.id} group={group} currentSlug={currentSlug} />
        ))}
      </nav>
    </aside>
  );
}

function JdkSetup() {
  return (
    <>
      <p>
        Install a <a href="https://adoptium.net/temurin/releases/?version=21">Java Development Kit (JDK), version 21 or newer</a> for your operating system.
        The JDK includes <code>javac</code>, the compiler, and <code>java</code>, the launcher that runs your compiled program.
      </p>
      <p>Open a new terminal and check that both tools are available.</p>
      <CodePanel label="Terminal" value={'java -version\njavac -version'} />
      <div className="setup-note">
        <p>If a command is missing, check that your JDK’s <code>bin</code> directory is on your <code>PATH</code>, then reopen the terminal.</p>
        <a href="https://dev.java/learn/getting-started/">Read the Java setup guide <span aria-hidden="true">↗</span></a>
      </div>
      <h3 id="recommended-editor">Recommended editor</h3>
      <p>Start with <a href="https://code.visualstudio.com/download">Visual Studio Code</a>. Open its <strong>Extensions</strong> view and install Microsoft’s <a href="https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack">Extension Pack for Java</a>. It adds Java completion, debugging, JUnit support, and Maven tools.</p>
      <p>Open the folder where you save the examples and run the commands in VS Code’s terminal. When you reach a framework or database lesson, see the <a href={lessonPath('local-development', 'editor-extensions')}>optional extensions for those projects</a>.</p>
      <p>For more Java tutorials, see the <a href="https://dev.java/learn/">official Java learning reference</a>.</p>
    </>
  );
}

function MavenSetup() {
  return (
    <>
      <p>
        Install <a href="https://maven.apache.org/install.html">Apache Maven</a> and a <a href="/lessons/running-java#jdk-setup">JDK</a> of version 21 or newer.
        Get the course repository and open its Maven project.
      </p>
      <CodePanel
        label="Terminal"
        value={'git clone https://github.com/roborat01/Java-Systems.git\ncd Java-Systems/examples/task-model\nmvn -version'}
      />
      <p>If you already have the course repository, open <code>examples/task-model</code> in your local copy and run <code>mvn -version</code>. Check that it reports Java 21 or newer.</p>
      <p>
        The project’s <code>pom.xml</code> tells Maven to compile for Java 21 and use JUnit for tests.
        Maven compiles code from <code>src/main/java</code> and runs tests from <code>src/test/java</code>.
        The first test run downloads the project’s dependencies.
      </p>
      <a href="https://github.com/roborat01/Java-Systems/tree/main/examples/task-model">View the example project on GitHub <span aria-hidden="true">↗</span></a>
    </>
  );
}

function ProjectDownload({ title, filename }: { title: string; filename: string }) {
  return (
    <a href={`/downloads/${filename}`} download>
      <strong>{title}</strong><span>Source ZIP <span aria-hidden="true">↓</span></span>
    </a>
  );
}

function PlainJavaSetup() {
  return (
    <>
      <p>Extract both ZIPs. Each has its own README and the same API contract.</p>
      <div className="project-downloads">
        <ProjectDownload title="React frontend" filename="task-tracker.zip" />
        <ProjectDownload title="Plain Java backend" filename="task-api.zip" />
      </div>
      <h3>Start the Java API</h3>
      <p>Open the extracted <code>task-api</code> directory in a terminal. Use <a href="/lessons/running-java#jdk-setup">JDK 21 or newer</a> and <a href="https://maven.apache.org/install.html">Maven</a>.</p>
      <CodePanel label="Terminal" value={'mvn package\njava -jar target/task-api.jar'} />
      <p>Leave the process running. Open <a href="http://localhost:8080/api/tasks">localhost:8080/api/tasks</a> to check that it returns an empty array.</p>
      <h3>Start the React tracker</h3>
      <p>In a second terminal, open <code>task-tracker</code> with Node.js 22.12 or newer in the Node 22 release line, or Node.js 24 or newer. Create <code>.env.local</code> in that directory with these values.</p>
      <CodePanel label=".env.local" value={'VITE_TASK_DATA_SOURCE=api\nVITE_TASK_API_BASE_URL=http://localhost:8080'} />
      <CodePanel label="Terminal" value={'npm ci\nnpm run dev'} />
      <p>Open <a href="http://localhost:5174">localhost:5174</a> and check that the header says <strong>Java API</strong>. In the terminal examples below, use <code>curl.exe</code> if Windows PowerShell treats <code>curl</code> as an alias.</p>
    </>
  );
}

function SpringBootSetup() {
  return (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React frontend" filename="task-tracker.zip" />
        <ProjectDownload title="Spring Boot backend" filename="task-api-spring.zip" />
      </div>
      <p>If the plain Java server is running, stop it with <kbd>Ctrl+C</kbd> to free port 8080. Use the same JDK and Maven setup from the <a href="/lessons/react-and-plain-java#local-setup">plain Java lesson</a>.</p>
      <p>Extract the Spring Boot ZIP and open the <code>task-api-spring</code> directory in a terminal.</p>
      <CodePanel label="Terminal" value={'mvn package\njava -jar target/task-api-spring.jar'} />
      <p>Keep React in API mode at <code>http://localhost:8080</code>. Refresh <a href="http://localhost:5174">localhost:5174</a>. A fresh Java process starts with an empty list because both servers store tasks in memory.</p>

      <h3>Compare the request flow</h3>
      <div className="table-scroll" role="region" aria-label="Request flow comparison" tabIndex={0}>
        <table className="request-comparison">
          <thead><tr><th scope="col">Step</th><th scope="col">Plain Java</th><th scope="col">Spring Boot</th></tr></thead>
          <tbody>
            <tr><th scope="row">Route</th><td>A handler checks the URL and method.</td><td>Spring MVC matches an annotated controller method.</td></tr>
            <tr><th scope="row">Read and write JSON</th><td>The handler calls Jackson and writes the response bytes.</td><td>Message converters bind the request body and serialize the returned value.</td></tr>
            <tr><th scope="row">Validate</th><td>The handler checks the input and writes errors.</td><td>An interceptor checks the ID and content type, the controller validates fields, and advice formats errors.</td></tr>
            <tr><th scope="row">Store tasks</th><td>The server creates a store and passes it into the handler.</td><td>Spring creates a service and supplies it to the controller constructor.</td></tr>
          </tbody>
        </table>
      </div>

      <h3>Run the same checks against either server</h3>
      <p>Start a fresh backend. In another terminal, run the included checker from your extracted backend folder. The checker adds two tasks. Restart before running it again or comparing the other backend.</p>
      <CodePanel label="Terminal" value="node check-task-api.mjs" />
      <p>In the terminal examples below, use <code>curl.exe</code> if Windows PowerShell treats <code>curl</code> as an alias.</p>
    </>
  );
}

function LocalDevelopmentSetup() {
  return (
    <>
      <h3>Choose a sample app</h3>
      <ul className="lesson-steps">
        <li>Use the React tracker in <code>mock</code> mode to practice with Node.js alone. The <a href={lessonPath('react-and-plain-java', 'local-setup')}>plain Java</a>, <a href={lessonPath('react-and-spring-boot', 'spring-setup')}>in-memory Spring Boot</a>, and <a href={lessonPath('react-and-quarkus', 'react-quarkus-setup')}>Quarkus</a> backends run with JDK 21 and Maven and need no database.</li>
        <li>The <a href={lessonPath('postgres-and-production', 'postgres-setup')}>persistent tracker</a> and <a href={lessonPath('booking-and-concurrency', 'booking-setup')}>booking lab</a> need PostgreSQL. Use a local install, an existing PostgreSQL server, or the Docker Compose option in those lessons.</li>
      </ul>
      <h3 id="editor-extensions">Optional VS Code extensions for sample apps</h3>
      <p>Start with the <a href={lessonPath('running-java', 'recommended-editor')}>recommended editor and Java pack</a>. Install <a href="https://maven.apache.org/install.html">Apache Maven</a> for the sample backends, then open the extracted folder containing <code>pom.xml</code> in VS Code.</p>
      <ul className="lesson-steps">
        <li><a href="https://marketplace.visualstudio.com/items?itemName=vmware.vscode-boot-dev-pack">Spring Boot Extension Pack</a> adds Spring configuration assistance and a dashboard for running and debugging Spring Boot apps.</li>
        <li><a href="https://marketplace.visualstudio.com/items?itemName=redhat.vscode-quarkus">Quarkus Tools by Red Hat</a> adds Quarkus configuration assistance and project commands.</li>
        <li><a href="https://marketplace.visualstudio.com/items?itemName=ms-ossdata.vscode-pgsql">PostgreSQL for VS Code</a> connects to a running database so you can browse tables and run SQL. You can also use <a href="https://www.pgadmin.org/download/">pgAdmin</a> or <code>psql</code>.</li>
      </ul>
      <p>If <code>psql</code> is missing from your Windows terminal, open SQL Shell (psql) from the Start menu.</p>
      <h3 id="native-postgres">Create a database without Docker</h3>
      <p>Install and start <a href="https://www.postgresql.org/download/">PostgreSQL</a> for Windows, macOS, or Linux. Save the administrator credentials and port from setup. In your database client, connect as that administrator to the <code>postgres</code> database on <code>localhost:5432</code>, adjusting the port if needed.</p>
      <p>Run the two statements for the app you want to try, one statement at a time. Run <code>CREATE DATABASE</code> outside any open transaction. Replace the quoted placeholder with a password you choose for that app’s database account.</p>
      <CodePanel label="SQL for the persistent tracker" language="sql" value={"CREATE ROLE tasks LOGIN PASSWORD 'replace-with-a-password';\nCREATE DATABASE tasks OWNER tasks;"} />
      <CodePanel label="SQL for the booking lab" language="sql" value={"CREATE ROLE booking LOGIN PASSWORD 'replace-with-a-password';\nCREATE DATABASE booking OWNER booking;"} />
      <p>Reconnect using the new database name, app role, and password. Flyway creates the app’s tables on its first start. If you already have a hosted PostgreSQL database, use a dedicated database and a role with permission to create tables in its schema. Use the provider’s JDBC host, port, and TLS settings in the app’s database URL.</p>
    </>
  );
}

function PostgresSetup() {
  return (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React frontend" filename="task-tracker.zip" />
        <ProjectDownload title="PostgreSQL backend" filename="task-api-postgres.zip" />
      </div>
      <p>Stop any earlier task backend on port 8080 and open the extracted backend folder. Choose one database setup below.</p>
      <details className="setup-option" open>
        <summary>Local PostgreSQL without Docker</summary>
        <p>Use JDK 21 and Maven. <a href={lessonPath('local-development', 'native-postgres')}>Create the tasks database and role</a>. Enter the role password and choose a separate sign-in password of 12–72 ASCII characters. The commands provision an app account named <code>learner</code>. Adjust the URL if using a different port or an existing server.</p>
        <CodePanel label="PowerShell 7" value={[
          "$env:TASK_DATABASE_URL = 'jdbc:postgresql://localhost:5432/tasks'",
          "$env:TASK_DATABASE_USER = 'tasks'",
          "$env:TASK_DATABASE_PASSWORD = Read-Host 'Database password' -MaskInput",
          '$env:TASK_JWT_SECRET = [Convert]::ToBase64String([System.Security.Cryptography.RandomNumberGenerator]::GetBytes(32))',
          "$env:TASK_BOOTSTRAP_USERNAME = 'learner'",
          "$env:TASK_BOOTSTRAP_PASSWORD = Read-Host 'Learner sign-in password' -MaskInput",
          'mvn package',
          'java -jar target/task-api-postgres.jar',
        ].join('\n')} />
        <details className="setup-option">
          <summary>Bash commands (macOS/Linux)</summary>
          <p>Use OpenSSL to generate the signing key.</p>
          <CodePanel label="Bash" value={[
            'export TASK_DATABASE_URL=jdbc:postgresql://localhost:5432/tasks',
            'export TASK_DATABASE_USER=tasks',
            "read -rsp 'Database password: ' TASK_DATABASE_PASSWORD; printf '\\n'",
            'export TASK_DATABASE_PASSWORD',
            'export TASK_JWT_SECRET="$(openssl rand -base64 32)"',
            'export TASK_BOOTSTRAP_USERNAME=learner',
            "read -rsp 'Learner sign-in password: ' TASK_BOOTSTRAP_PASSWORD; printf '\\n'",
            'export TASK_BOOTSTRAP_PASSWORD',
            'mvn package',
            'java -jar target/task-api-postgres.jar',
          ].join('\n')} />
        </details>
      </details>
      <details className="setup-option">
        <summary>Docker Compose</summary>
        <p>Copy <code>.env.example</code> to <code>.env</code> and set the database password, signing key, and first account credentials. The backend README includes signing key commands.</p>
        <CodePanel label="Terminal" value="docker compose up --build -d" />
      </details>
      <p>Flyway creates the tables in either setup. Check <a href="http://localhost:8080/actuator/health">localhost:8080/actuator/health</a> for an <code>UP</code> status. In the React folder, save the configuration below as <code>.env.local</code> and run <code>npm ci</code> followed by <code>npm run dev</code>.</p>
      <CodePanel label=".env.local" value={'VITE_TASK_DATA_SOURCE=account-api\nVITE_TASK_API_BASE_URL=http://localhost:8080'} />
      <h3>Verify persistence and diagnose a failed request</h3>
      <p>Sign in at <a href="http://localhost:5174">localhost:5174</a>, add a task, and mark it complete. Stop the JAR with <kbd>Ctrl+C</kbd> and run it again in the same terminal, or run <code>docker compose restart api</code> for Compose. Refresh and sign in again. The completed task remains in PostgreSQL.</p>
      <p>Try an incorrect password. In the Network panel, find the 401 and copy the <code>X-Request-Id</code> response header. Match it with <code>requestId</code> in the API logs to see the route, status, and duration of that request.</p>
      <p>Read the logs in the terminal running the JAR, or use <code>docker compose logs --tail=80 api</code> for Compose.</p>
      <p>The backend README explains how to deploy the container with a managed PostgreSQL database and connect a separate hosted React project on Vercel.</p>
    </>
  );
}

function BookingSetup() {
  return (
    <>
      <div className="project-downloads">
        <ProjectDownload title="Studio booking lab" filename="booking-lab.zip" />
      </div>
      <p>Extract the ZIP and open its folder in a terminal with JDK 21 and Maven. Use Node.js 22.12+ in the 22 release line or Node.js 24+ for the optional race checker.</p>
      <details className="setup-option" open>
        <summary>Local PostgreSQL without Docker</summary>
        <p><a href={lessonPath('local-development', 'native-postgres')}>Create the booking database and role</a>. Set these variables in the terminal you’ll use to start the app. Enter the role password when prompted and adjust the URL for a different port or an existing server.</p>
        <CodePanel label="PowerShell 7" value={[
          "$env:BOOKING_DATABASE_URL = 'jdbc:postgresql://localhost:5432/booking'",
          "$env:BOOKING_DATABASE_USER = 'booking'",
          "$env:BOOKING_DATABASE_PASSWORD = Read-Host 'Database password' -MaskInput",
        ].join('\n')} />
        <details className="setup-option">
          <summary>Bash commands (macOS/Linux)</summary>
          <CodePanel label="Bash" value={[
            'export BOOKING_DATABASE_URL=jdbc:postgresql://localhost:5432/booking',
            'export BOOKING_DATABASE_USER=booking',
            "read -rsp 'Database password: ' BOOKING_DATABASE_PASSWORD; printf '\\n'",
            'export BOOKING_DATABASE_PASSWORD',
          ].join('\n')} />
        </details>
      </details>
      <details className="setup-option">
        <summary>Docker Compose</summary>
        <p>In a fresh terminal, start the included database. The app defaults match the Compose database on port 5547.</p>
        <CodePanel label="Terminal" value="docker compose up -d --wait" />
      </details>
      <p>With the database running, build and start the app in the same terminal. Flyway creates and seeds the tables on startup.</p>
      <CodePanel label="Terminal" value={'mvn package\njava -jar target/booking-lab.jar'} />
      <p>Open <a href="http://localhost:8087">localhost:8087</a>, reserve a slot, and watch its confirmation. One Spring Boot app serves the browser UI and runs all three backend modules.</p>
      <h3>Trace the booking flow</h3>
      <ol className="lesson-steps">
        <li>The catalog reads rooms, times, and availability for the browser.</li>
        <li>The reservations module inserts the booking. PostgreSQL enforces one booking per slot.</li>
        <li>The same transaction inserts a confirmation job. The worker processes it after commit, and the browser reads its status separately.</li>
      </ol>
      <p>A stale availability screen can show an already-booked slot. The reservation still goes through the database constraint. An uncertain response can be retried with the same key.</p>
      <p>Keep these modules together while one team can deploy them comfortably. An independently scaled confirmation worker may help if queue delays mount or an external provider fails often. Splitting delivery adds retries, monitoring, and a delay between the booking and its confirmation.</p>
    </>
  );
}

function ReactQuarkusSetup() {
  return (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React frontend" filename="task-tracker.zip" />
        <ProjectDownload title="Quarkus task reader" filename="task-read-quarkus.zip" />
      </div>
      <p>Extract both ZIPs. In the Quarkus project, use JDK 21 and Maven to build and start the API with one sample task.</p>
      <CodePanel label="Terminal" value={'mvn package\njava "-Dcomparison.task-title=Review Java" -jar target/quarkus-app/quarkus-run.jar'} />
      <p>In the React folder, create or edit <code>.env.local</code> and set the following values. Run <code>npm ci</code> and <code>npm run dev</code>.</p>
      <CodePanel label=".env.local" value={'VITE_TASK_DATA_SOURCE=read-only-api\nVITE_TASK_API_BASE_URL=http://localhost:8089'} />
      <p>Open <a href="http://localhost:5174">localhost:5174</a> and check for <strong>Read-only API</strong> and the sample task. For startup and packaging measurements, see <a href={lessonPath('spring-boot-and-quarkus')}>Spring Boot and Quarkus</a>.</p>
    </>
  );
}

function QuarkusSetup() {
  return (
    <>
      <div className="project-downloads">
        <ProjectDownload title="Spring Boot backend" filename="task-api-spring.zip" />
        <ProjectDownload title="Quarkus task reader" filename="task-read-quarkus.zip" />
      </div>
      <p>Extract both ZIPs side by side. Use JDK 21, Maven, and Node.js. Run <code>mvn package</code> in both project directories.</p>
      <p>From the Quarkus project, start the packaged app. Keep the whole <code>target/quarkus-app</code> directory together. The Spring Boot comparison builds one executable JAR.</p>
      <CodePanel label="Terminal" value="java -jar target/quarkus-app/quarkus-run.jar" />
      <p>Open <a href="http://localhost:8089/api/tasks">localhost:8089/api/tasks</a>, then run the comparison below. The script starts its own processes on temporary local ports.</p>
    </>
  );
}

const sqlPracticeSetup = (
  <p>Save each SQL file with the name shown and run the corresponding command with <code>psql</code>. Use a <a href={lessonPath('local-development', 'native-postgres')}>local PostgreSQL database and role</a> with permission to create temporary tables. Change the username, database, or port in the command if needed. Each lab rolls back its temporary tables when it finishes.</p>
);

const lessonSetups = new Map([
  ['running-java', { id: 'jdk-setup', title: 'Set up your JDK', content: <JdkSetup /> }],
  ['java-annotations', { id: 'read-annotations', title: 'Read an annotation', content: (
    <>
      <p><code>@Override</code> is checked by the compiler. JUnit reads <code>@Test</code> to discover tests. Spring reads <code>@GetMapping</code> to register HTTP routes. The annotation marks the code, and the compiler, a tool, or the framework supplies the behavior.</p>
      <p>When declaring your own annotation, <code>@Target</code> controls where it can appear. <code>@Retention(SOURCE)</code> keeps it in the source, <code>CLASS</code> includes it in the class file without making it available to reflection, and <code>RUNTIME</code> allows reflection to read it. <code>CLASS</code> is the default.</p>
      <p>Save each example with its displayed filename and run the commands in that directory with <a href={lessonPath('running-java', 'jdk-setup')}>JDK 21</a>. <a href="https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/lang/annotation/RetentionPolicy.html">Java retention policies</a></p>
    </>
  ) }],
  ['debugging-java', { id: 'debugger-setup', title: 'Set up the Java debugger', content: (
    <>
      <p>Install the <a href="https://marketplace.visualstudio.com/items?itemName=vscjava.vscode-java-pack">Extension Pack for Java</a> in VS Code. Save <code>DebugInventory.java</code> in a practice folder and open that folder. Start with a breakpoint in this small file before debugging a server. <a href="https://code.visualstudio.com/docs/java/java-debugging">VS Code Java debugging guide</a></p>
      <p>To transfer the same skill to the inventory app, open the Spring Boot project in VS Code and run it in the debugger with the database settings from <a href={lessonPath('inventory-and-spring-boot', 'inventory-spring-setup')}>the inventory setup</a>. Put a breakpoint in <code>InventoryController.product()</code>, open a product in React, and step into <code>InventoryService.product()</code> to inspect the ID and lookup.</p>
    </>
  ) }],
  ['sql-joins', { id: 'run-the-joins', title: 'Run the join examples', content: sqlPracticeSetup }],
  ['jpa-fetching-and-n-plus-one', { id: 'choose-a-fetch-plan', title: 'Choose a fetch plan for one request', content: (
    <>
      {sqlPracticeSetup}
      <p>N+1 means one query loads the parent list and a further query runs for each parent as code reads related data. Count queries for a specific request. For an account overview that needs every session object, a model with an <code>Account.sessions</code> association could use a fetch join. If the screen needs only the number of sessions, return that count in a summary DTO.</p>
      <CodePanel label="Illustrative JPQL for a model with Account.sessions" language="sql" value="select a from Account a left join fetch a.sessions" />
      <p>This query illustrates a bidirectional mapping. The inventory app currently navigates from sessions to accounts. Start with the SQL lab below to see how the result shape changes. <a href="https://docs.hibernate.org/orm/current/querylanguage/html_single/#association-fetching">Hibernate association fetching</a></p>
    </>
  ) }],
  ['jpa-lifecycle-cascades-and-locking', { id: 'trace-entity-changes', title: 'Trace a change from the entity to the database', content: (
    <>
      {sqlPracticeSetup}
      <p>An entity loaded in an active persistence context is managed. Hibernate tracks changes and can write them when it flushes, before the transaction commits. A rollback discards the database changes. An entity becomes detached when it leaves that context, so changing that instance alone after the transaction ends does not update the database.</p>
      <p>Optimistic locking checks a version when saving. Pessimistic locking acquires a database lock during the transaction. Use a version check when users can edit stale copies, and decide how the application should respond to a conflict.</p>
      <CodePanel label="Illustrative JPA field" language="java" value={'@Version\nprivate long version;'} />
      <p>A real mapping also needs a version column in the database. The first lab below shows what the version check does in SQL. <a href="https://jakarta.ee/specifications/persistence/3.2/">Jakarta Persistence specification</a></p>
    </>
  ) }],
  ['database-relationships-and-jpa', { id: 'choose-cardinality', title: 'Choose the relationship and its cardinality', content: (
    <>
      <p>Ask how many rows on each side may be related to one row on the other side. An account can have <strong>zero or more</strong> sessions. Each session has <strong>exactly one</strong> account. Check the minimum as well as the maximum. An optional relationship can have zero related rows.</p>
      <div className="table-scroll" role="region" aria-label="Cardinality in PostgreSQL and JPA" tabIndex={0}>
        <table className="request-comparison">
          <thead><tr><th scope="col">Relationship</th><th scope="col">PostgreSQL</th><th scope="col">JPA</th></tr></thead>
          <tbody>
            <tr><th scope="row">One-to-one</th><td>A unique foreign key or a primary key that is also a foreign key. An account may have no profile row.</td><td><code>@OneToOne</code></td></tr>
            <tr><th scope="row">One-to-many</th><td>The foreign key lives in the sessions table. Multiple rows can reference the same account.</td><td><code>@OneToMany</code> when navigating from an account to its sessions.</td></tr>
            <tr><th scope="row">Many-to-one</th><td>The same foreign key viewed from the session. <code>NOT NULL</code> makes it required.</td><td><code>@ManyToOne</code> on the session’s account field.</td></tr>
            <tr><th scope="row">Many-to-many</th><td>A join table holds both foreign keys. A primary key on the pair prevents duplicate links.</td><td><code>@ManyToMany</code>, or an entity for the join table when the relationship has its own data.</td></tr>
          </tbody>
        </table>
      </div>
      <p>The inventory app maps only the direction it needs. If you also add a sessions collection to the account, <code>@OneToMany(mappedBy = "account")</code> points to the Java field on <code>InventorySession</code> that owns the link. <code>mappedBy</code> takes a Java field name here. <code>@JoinColumn</code> takes the database column name.</p>
      <p>For the SQL lab, save the displayed file and use <a href={lessonPath('local-development', 'native-postgres')}>a local PostgreSQL database and role</a> with permission to create temporary tables. For the Java example, use the existing inventory backend and its checker. <a href="https://www.postgresql.org/docs/17/ddl-constraints.html">PostgreSQL constraints</a> · <a href="https://jakarta.ee/specifications/persistence/3.2/">Jakarta Persistence specification</a></p>
    </>
  ) }],
  ['maven-and-junit', { id: 'maven-setup', title: 'Set up the Maven project', content: <MavenSetup /> }],
  ['patterns-across-languages', { id: 'pattern-guide', title: 'What to learn first', content: (
    <>
      <p>Refactoring.Guru’s TypeScript and Java catalogs share the same 22 patterns. This course already covers those 22 and <a href={lessonPath('interpreter')}>Interpreter</a>, the remaining classic Gang of Four pattern. Browse the <a href="https://refactoring.guru/design-patterns/typescript">TypeScript catalog</a> and the <a href="https://refactoring.guru/design-patterns/java">Java catalog</a> for more examples.</p>
      <ul className="lesson-steps">
        <li>Start with <strong>factories, Adapter, and Strategy</strong>. They help you switch implementations, integrate an API with a different interface, and pass in a rule that can change.</li>
        <li>Read <strong>Flyweight</strong> when repeated data creates measurable memory pressure, <strong>Visitor</strong> when you need several operations on a stable set of object types, and <strong>Interpreter</strong> when you have a small expression language to evaluate.</li>
      </ul>
      <h3>Run the comparisons</h3>
      <p>Save each file with the name shown. Run either language’s commands in that folder, or run both and check that they print the same output. Use <a href={lessonPath('running-java', 'jdk-setup')}>JDK 21</a> for Java. For TypeScript, use Node.js and run <code>npm install --save-dev typescript</code> once in your practice folder if it has no TypeScript compiler.</p>
    </>
  ) }],
  ['libraries-and-dependencies', { id: 'read-a-pom', title: 'Read a Maven dependency', content: (
    <>
      <p>The JDK already provides libraries such as <code>java.util</code> for collections. To use a third-party library like Jackson, declare it as a dependency in <code>pom.xml</code>, much as you would in <code>package.json</code> for a React project. Maven downloads the artifact and makes it available on the appropriate classpath.</p>
      <p>Maven coordinates use <code>groupId</code>, <code>artifactId</code>, and <code>version</code>. Dependencies you list are direct. Dependencies brought in by those libraries are transitive. The Maven Dependency Plugin provides <code>mvn dependency:tree</code> to show the resolved set and where each dependency comes from.</p>
      <p>Use <a href={lessonPath('maven-and-junit', 'maven-setup')}>JDK 21 and Maven</a>. Download each backend as you reach its example and open a terminal in the folder with its <code>pom.xml</code>. Maven may need internet access the first time it resolves the libraries.</p>
      <p>Before adding a library, check its documentation, license, maintenance, and release history. Prefer versions managed by your framework where available. Review the dependency tree and run the project’s tests after updates. <a href="https://maven.apache.org/guides/introduction/introduction-to-dependency-mechanism.html">Maven’s dependency guide</a> explains version resolution and scopes.</p>
    </>
  ) }],
  ['local-development', { id: 'local-setup', title: 'Choose a local setup', content: <LocalDevelopmentSetup /> }],
  ['http-and-api-contracts', { id: 'http-setup', title: 'Start a task API', content: (
    <p>Follow the <a href={lessonPath('react-and-plain-java', 'local-setup')}>plain Java setup</a> to start the task API on port 8080. On Windows, use <code>curl.exe</code> if PowerShell treats <code>curl</code> as an alias.</p>
  ) }],
  ['react-and-plain-java', { id: 'local-setup', title: 'Download and run the apps', content: <PlainJavaSetup /> }],
  ['react-and-spring-boot', { id: 'spring-setup', title: 'Switch to Spring Boot', content: <SpringBootSetup /> }],
  ['react-and-quarkus', { id: 'react-quarkus-setup', title: 'Run React with Quarkus', content: <ReactQuarkusSetup /> }],
  ['postgres-and-production', { id: 'postgres-setup', title: 'Run the persistent tracker', content: <PostgresSetup /> }],
  ['booking-and-concurrency', { id: 'booking-setup', title: 'Run the booking lab', content: <BookingSetup /> }],
  ['inventory-with-mock-data', { id: 'inventory-setup', title: 'Run the inventory app', content: (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React inventory app" filename="inventory.zip" />
      </div>
      <p>Extract the ZIP and open the <code>inventory</code> directory in a terminal. Use Node.js 22.12 or later in the Node 22 line, or Node.js 24 or later.</p>
      <CodePanel label="Terminal" value={'npm ci\nnpm run dev'} />
      <p>Open <a href="http://localhost:5175">localhost:5175</a>. Sign in as the local demo admin with <code>admin</code> / <code>admin</code>, or create a normal account. You can run the entire demo without Docker or a Java backend.</p>
    </>
  ) }],
  ['inventory-and-plain-java', { id: 'inventory-java-setup', title: 'Connect the inventory to Java', content: (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React inventory app" filename="inventory.zip" />
        <ProjectDownload title="Plain Java inventory API" filename="inventory-api.zip" />
      </div>
      <p>Extract both projects. Follow the Java API README to create the PostgreSQL database and role, set the database password, and enable the demo admin. Start the API and check <a href="http://127.0.0.1:8088/api/health">the health endpoint</a> for an <code>UP</code> status.</p>
      <p>In the React project, save this setting in <code>.env.local</code>.</p>
      <CodePanel label=".env.local" value="VITE_INVENTORY_SOURCE=api" />
      <CodePanel label="Terminal" value={'npm ci\nnpm run dev'} />
      <p>Open <a href="http://localhost:5175">localhost:5175</a>. Sign up as a normal user or use <code>admin</code> / <code>admin</code> when the local seed is enabled. Try adding a product and its photo, restart the Java server, then check that both are still there.</p>
    </>
  ) }],
  ['inventory-and-spring-boot', { id: 'inventory-spring-setup', title: 'Switch the inventory to Spring Boot', content: (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React inventory app" filename="inventory.zip" />
        <ProjectDownload title="Spring Boot inventory API" filename="inventory-api-spring.zip" />
      </div>
      <p>Stop the plain Java API if it is running. Follow the Spring Boot README to reuse the PostgreSQL database and the absolute path to your existing image directory, or set up a new database. Start the Spring Boot JAR and check <a href="http://127.0.0.1:8088/api/health">the health endpoint</a>.</p>
      <p>In the React project, use the same <code>.env.local</code> setting as before. Run <code>npm ci</code> and <code>npm run dev</code> if the frontend is stopped.</p>
      <CodePanel label=".env.local" value="VITE_INVENTORY_SOURCE=api" />
      <p>Open <a href="http://localhost:5175">localhost:5175</a>. With the same database and image location, the Spring Boot server can read the accounts, products, and photos created in Phase 2.</p>
    </>
  ) }],
  ['inventory-and-quarkus', { id: 'inventory-quarkus-setup', title: 'Switch the inventory to Quarkus', content: (
    <>
      <div className="project-downloads">
        <ProjectDownload title="React inventory app" filename="inventory.zip" />
        <ProjectDownload title="Quarkus inventory API" filename="inventory-api-quarkus.zip" />
      </div>
      <p>Stop the earlier API if it is running. In the Quarkus download, follow the README to set the PostgreSQL password. If you have inventory data already, reuse that database and set <code>INVENTORY_IMAGE_DIR</code> to the absolute path of the existing image directory.</p>
      <CodePanel label="Terminal" value={'mvn package\njava -jar target/quarkus-app/quarkus-run.jar'} />
      <p>Check <a href="http://127.0.0.1:8088/api/health">the health endpoint</a>. Keep <code>VITE_INVENTORY_SOURCE=api</code> in React’s <code>.env.local</code> and open <a href="http://localhost:5175">localhost:5175</a>. If Vite is already running against port 8088, leave it running while you switch backends.</p>
    </>
  ) }],
  ['spring-boot-and-quarkus', { id: 'quarkus-setup', title: 'Build both examples', content: <QuarkusSetup /> }],
]);

function Lesson({ lesson, nextLesson, onOpenTopics }: { lesson: LessonContent; nextLesson?: LessonContent; onOpenTopics: () => void }) {
  const setup = lessonSetups.get(lesson.slug);
  const firstExample = lesson.examples[0];
  const previewCommand = firstExample.commands.split('\n').at(-1);
  const previewOutput = firstExample.output.split('\n')[0];

  return (
    <main id="main-content">
      <div className="lesson-hero">
        <div>
          <p className="eyebrow">{lesson.category}</p>
          <h1>{lesson.title}</h1>
          <p className="hero-description">{lesson.description}</p>
        </div>
        <div className="hero-terminal" aria-label="Example terminal output">
          <div className="terminal-bar"><span /><span /><span /> <span>Terminal</span></div>
          <div className="terminal-screen">
            <code><span>$</span> {previewCommand}</code>
            <code>{previewOutput}</code>
          </div>
        </div>
      </div>

      <nav className="lesson-nav" aria-label="On this page">
        <span>On this page</span>
        {setup && <a href={`#${setup.id}`}>{setup.title}</a>}
        {lesson.patternGuide && <a href="#using-the-pattern">Using this pattern</a>}
        {lesson.review && <a href="#concepts-to-review">Concepts to review</a>}
        {lesson.examples.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
      </nav>

      {setup && (
        <section className="lesson-section" id={setup.id} aria-labelledby={`${setup.id}-title`}>
          <h2 id={`${setup.id}-title`}>{setup.title}</h2>
          {setup.content}
        </section>
      )}

      {lesson.patternGuide && (
        <section className="lesson-section" id="using-the-pattern" aria-labelledby="pattern-guide-title">
          <h2 id="pattern-guide-title">Using this pattern</h2>
          <h3>How it works</h3>
          <p>{lesson.patternGuide.mechanics}</p>
          <h3>When it helps</h3>
          <p>{lesson.patternGuide.use}</p>
          <h3>Trade-offs</h3>
          <p>{lesson.patternGuide.tradeoff}</p>
        </section>
      )}

      {lesson.review && (
        <section className="lesson-section" id="concepts-to-review" aria-labelledby="concepts-title">
          <h2 id="concepts-title">Concepts to review</h2>
          <ul className="review-list">
            {lesson.review.map(({ slug, section, concept, explanation }) => (
              <li key={concept}>
                <a href={lessonPath(slug, section)}>{concept}</a>
                <p>{explanation}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {lesson.examples.map((example, index) => (
        <section key={example.id} className="lesson-section" id={example.id} aria-labelledby={`${example.id}-title`}>
          <p className="eyebrow">Example {index + 1}</p>
          <h2 id={`${example.id}-title`}>{example.title}</h2>
          <p>{example.description}</p>
          {example.files.map(({ filename, source }) => (
            <CodePanel key={filename} label={filename} value={source.trimEnd()} />
          ))}
          <h3>Run it in your terminal</h3>
          {example.runIn ? (
            <p><a href={lessonPath(example.runIn.slug, example.runIn.section)}>{example.runIn.label}</a> before running this command from its project folder.</p>
          ) : !setup && (
            <p>Save the code with the filename shown above. Run these commands from the directory containing that file.</p>
          )}
          <CodePanel label="Terminal" value={example.commands} />
          <div className="output">
            <span>Expected output</span>
            <pre><code>{example.output}</code></pre>
          </div>
          <p>{example.note}</p>
          {lesson.patternGuide && (
            <>
              <h3>Try a variation</h3>
              <p>{lesson.patternGuide.variation}</p>
            </>
          )}
        </section>
      ))}
      <footer className="lesson-footer">
        <a href="#topics" onClick={onOpenTopics}>Back to topics <span aria-hidden="true">↑</span></a>
        {nextLesson && (
          <a href={lessonPath(nextLesson.slug)}>Next: {nextLesson.title} <span aria-hidden="true">→</span></a>
        )}
      </footer>
    </main>
  );
}

const oldPathname = window.location.pathname.replace(/\/$/, '') || '/';
const movedPath = movedPatternPath(oldPathname, window.location.hash);
if (movedPath) {
  const url = new URL(movedPath, window.location.origin);
  url.search = window.location.search;
  window.history.replaceState(window.history.state, '', url);
}
const pathname = window.location.pathname.replace(/\/$/, '') || '/';
const lessonIndex = pathname === '/' ? 0 : lessons.findIndex(({ slug }) => lessonPath(slug) === pathname);
const currentLesson = lessons[lessonIndex];
document.title = `${currentLesson?.title ?? 'Lesson not found'} | Java Systems`;

function App() {
  const [topicsOpen, setTopicsOpen] = useState(() => window.location.hash === '#topics');

  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    section?.scrollIntoView();
  }, []);

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to lesson</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <BrandMark />
            <span>Java Systems</span>
          </a>
          <Appearance />
        </div>
      </header>
      <div className="layout">
        <TopicList currentSlug={currentLesson?.slug} open={topicsOpen} onToggle={() => setTopicsOpen(open => !open)} />
        {currentLesson ? <Lesson lesson={currentLesson} nextLesson={lessons[lessonIndex + 1]} onOpenTopics={() => setTopicsOpen(true)} /> : (
          <main id="main-content" className="missing-lesson">
            <h1>Lesson not found</h1>
            <p><a href={lessonPath(lessons[0].slug)}>Go to Running Java</a></p>
          </main>
        )}
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
