import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { Appearance } from './Appearance';
import { lessonPath, lessons } from './lessons/catalog';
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

function JavaSource({ source }: { source: string }) {
  const tokens = source.split(/("[^"\n]*"|\b(?:public|private|final|class|static|void|if|return|switch|case|default|for|boolean|double|int|try|catch|throw|new|this|interface|implements|extends|super|record|import|package|true|false|null|String|System)\b)/g);

  return tokens.map((token, index) => {
    if (index % 2 === 0) return token;

    return (
      <span key={index} className={token.startsWith('"') ? 'token-string' : 'token-keyword'}>
        {token}
      </span>
    );
  });
}

function CodePanel({ label, value, java = false }: { label: string; value: string; java?: boolean }) {
  return (
    <div className="code-panel">
      <div className="code-bar">
        <span>{label}</span>
        <CopyButton value={value} label={label === 'Terminal' ? 'terminal commands' : label} />
      </div>
      <pre tabIndex={0} aria-label={label}>
        <code>{java ? <JavaSource source={value} /> : value}</code>
      </pre>
    </div>
  );
}

function TopicList({ currentSlug }: { currentSlug?: string }) {
  return (
    <aside className="curriculum" id="topics">
      <nav aria-labelledby="topics-heading">
        <h2 id="topics-heading">Topics</h2>
        <ul className="lesson-links">
          {lessons.map(({ slug, title }) => (
            <li key={slug}>
              <a href={lessonPath(slug)} aria-current={slug === currentSlug ? 'page' : undefined}>
                <span className="topic-marker" aria-hidden="true" />
                {title}
              </a>
            </li>
          ))}
        </ul>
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
      <table className="request-comparison">
        <thead><tr><th scope="col">Step</th><th scope="col">Plain Java</th><th scope="col">Spring Boot</th></tr></thead>
        <tbody>
          <tr><th scope="row">Route</th><td>A handler checks the URL and method.</td><td>Spring MVC matches an annotated controller method.</td></tr>
          <tr><th scope="row">Read and write JSON</th><td>The handler calls Jackson and writes the response bytes.</td><td>Message converters bind the request body and serialize the returned value.</td></tr>
          <tr><th scope="row">Validate</th><td>The handler checks the input and writes errors.</td><td>An interceptor checks the ID and content type, the controller validates fields, and advice formats errors.</td></tr>
          <tr><th scope="row">Store tasks</th><td>The server creates a store and passes it into the handler.</td><td>Spring creates a service and supplies it to the controller constructor.</td></tr>
        </tbody>
      </table>

      <h3>Run the same checks against either server</h3>
      <p>Start a fresh backend. In another terminal, run the included checker from your extracted backend folder. The checker adds two tasks. Restart before running it again or comparing the other backend.</p>
      <CodePanel label="Terminal" value="node check-task-api.mjs" />
      <p>In the terminal examples below, use <code>curl.exe</code> if Windows PowerShell treats <code>curl</code> as an alias.</p>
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
      <p>In the extracted backend folder, copy <code>.env.example</code> to <code>.env</code> and set the database password, signing key, and first account credentials. The README includes commands to generate the signing key.</p>
      <p>Stop any earlier task backend on port 8080 and start Docker Compose. Flyway creates the tables and adds an index for each owner’s task list.</p>
      <CodePanel label="Terminal" value="docker compose up --build -d" />
      <p>Check <a href="http://localhost:8080/actuator/health">localhost:8080/actuator/health</a> for an <code>UP</code> status. In the React folder, use this configuration and run <code>npm ci</code> followed by <code>npm run dev</code>.</p>
      <CodePanel label=".env.local" value={'VITE_TASK_DATA_SOURCE=account-api\nVITE_TASK_API_BASE_URL=http://localhost:8080'} />
      <h3>Verify persistence and diagnose a failed request</h3>
      <p>Sign in at <a href="http://localhost:5174">localhost:5174</a>, add a task, and mark it complete. Run <code>docker compose restart api</code> and sign in after refreshing. The completed task remains in PostgreSQL.</p>
      <p>Try an incorrect password. In the Network panel, find the 401 and copy the <code>X-Request-Id</code> response header. Match it with <code>requestId</code> in the API logs to see the route, status, and duration of that request.</p>
      <CodePanel label="Terminal" value="docker compose logs --tail=80 api" />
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
      <p>Extract the ZIP and open its folder in a terminal with JDK 21, Maven, Node.js, and Docker Compose.</p>
      <CodePanel label="Terminal" value={'docker compose up -d --wait\nmvn package\njava -jar target/booking-lab.jar'} />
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

const lessonSetups = new Map([
  ['running-java', { id: 'jdk-setup', title: 'Set up your JDK', content: <JdkSetup /> }],
  ['maven-and-junit', { id: 'maven-setup', title: 'Set up the Maven project', content: <MavenSetup /> }],
  ['react-and-plain-java', { id: 'local-setup', title: 'Download and run the apps', content: <PlainJavaSetup /> }],
  ['react-and-spring-boot', { id: 'spring-setup', title: 'Switch to Spring Boot', content: <SpringBootSetup /> }],
  ['postgres-and-production', { id: 'postgres-setup', title: 'Run the persistent tracker', content: <PostgresSetup /> }],
  ['booking-and-concurrency', { id: 'booking-setup', title: 'Run the booking lab', content: <BookingSetup /> }],
  ['spring-boot-and-quarkus', { id: 'quarkus-setup', title: 'Build both examples', content: <QuarkusSetup /> }],
]);

function Lesson({ lesson, nextLesson }: { lesson: LessonContent; nextLesson?: LessonContent }) {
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
        {lesson.examples.map(({ id, title }) => <a key={id} href={`#${id}`}>{title}</a>)}
      </nav>

      {setup && (
        <section className="lesson-section" id={setup.id} aria-labelledby={`${setup.id}-title`}>
          <h2 id={`${setup.id}-title`}>{setup.title}</h2>
          {setup.content}
        </section>
      )}

      {lesson.examples.map((example, index) => (
        <section key={example.id} className="lesson-section" id={example.id} aria-labelledby={`${example.id}-title`}>
          <p className="eyebrow">Example {index + 1}</p>
          <h2 id={`${example.id}-title`}>{example.title}</h2>
          <p>{example.description}</p>
          {example.files.map(({ filename, source }) => (
            <CodePanel key={filename} label={filename} value={source.trimEnd()} java={filename.endsWith('.java')} />
          ))}
          <h3>Run it in your terminal</h3>
          {!setup && (
            <p>Save the code with the filename shown above. Run these commands from the directory containing that file.</p>
          )}
          <CodePanel label="Terminal" value={example.commands} />
          <div className="output">
            <span>Expected output</span>
            <pre><code>{example.output}</code></pre>
          </div>
          <p>{example.note}</p>
        </section>
      ))}
      <footer className="lesson-footer">
        <a href="#topics">Back to topics <span aria-hidden="true">↑</span></a>
        {nextLesson && (
          <a href={lessonPath(nextLesson.slug)}>Next: {nextLesson.title} <span aria-hidden="true">→</span></a>
        )}
      </footer>
    </main>
  );
}

const pathname = window.location.pathname.replace(/\/$/, '') || '/';
const lessonIndex = pathname === '/' ? 0 : lessons.findIndex(({ slug }) => lessonPath(slug) === pathname);
const currentLesson = lessons[lessonIndex];
document.title = `${currentLesson?.title ?? 'Lesson not found'} | Java Systems`;

function App() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to lesson</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">J</span>
            <span>Java Systems</span>
          </a>
          <div className="header-actions">
            <Appearance />
            <a className="reference" href="https://dev.java/learn/">Java reference <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </header>
      <div className="layout">
        <TopicList currentSlug={currentLesson?.slug} />
        {currentLesson ? <Lesson lesson={currentLesson} nextLesson={lessons[lessonIndex + 1]} /> : (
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
