import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { examples, lessonPath, upcomingTopics } from './lessons/running-java';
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
  const tokens = source.split(/("[^"\n]*"|\b(?:public|class|static|void|if|return)\b|\b(?:String|System)\b)/g);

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

function TopicList() {
  return (
    <aside className="curriculum" id="topics">
      <nav aria-labelledby="topics-heading">
        <h2 id="topics-heading">Topics</h2>
        <a className="current-topic" href={lessonPath} aria-current="page">
          <span className="topic-marker" aria-hidden="true" />
          Running Java
          <span className="topic-arrow" aria-hidden="true">›</span>
        </a>
        <p className="upcoming-label">Upcoming</p>
        <ul className="topic-list">
          {upcomingTopics.map((topic) => <li key={topic}>{topic}</li>)}
        </ul>
      </nav>
    </aside>
  );
}

function Lesson() {
  return (
    <main id="main-content">
      <div className="lesson-hero">
        <div>
          <p className="eyebrow">Getting started</p>
          <h1>Running Java</h1>
          <p className="hero-description">Set up your JDK, run a Java program, and pass input from the command line.</p>
        </div>
        <div className="hero-terminal" aria-label="Example terminal output">
          <div className="terminal-bar"><span /><span /><span /> <span>Terminal</span></div>
          <div className="terminal-screen">
            <code><span>$</span> java HelloWorld</code>
            <code>Hello, Java!</code>
          </div>
        </div>
      </div>

      <nav className="lesson-nav" aria-label="On this page">
        <span>On this page</span>
        <a href="#jdk-setup">Set up your JDK</a>
        {examples.map((example) => <a key={example.id} href={`#${example.id}`}>{example.title}</a>)}
      </nav>

      <section className="lesson-section" id="jdk-setup" aria-labelledby="jdk-title">
        <h2 id="jdk-title">Set up your JDK</h2>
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
      </section>

      {examples.map((example, index) => (
        <section key={example.id} className="lesson-section" id={example.id} aria-labelledby={`${example.id}-title`}>
          <p className="eyebrow">Example {index + 1}</p>
          <h2 id={`${example.id}-title`}>{example.title}</h2>
          <p>{example.description}</p>
          <CodePanel label={example.filename} value={example.source} java />
          <h3>Run it in your terminal</h3>
          <CodePanel label="Terminal" value={example.commands} />
          <div className="output">
            <span>Expected output</span>
            <pre><code>{example.output}</code></pre>
          </div>
          <p>{example.note}</p>
        </section>
      ))}
      <footer className="lesson-footer"><a href="#topics">Back to topics <span aria-hidden="true">↑</span></a></footer>
    </main>
  );
}

function App() {
  const pathname = window.location.pathname.replace(/\/$/, '') || '/';
  const isLesson = pathname === '/' || pathname === lessonPath;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to lesson</a>
      <header className="site-header">
        <div className="header-inner">
          <a className="brand" href="/">
            <span className="brand-mark" aria-hidden="true">J</span>
            <span>Java Systems</span>
          </a>
          <a className="reference" href="https://dev.java/learn/">Java reference <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <div className="layout">
        <TopicList />
        {isLesson ? <Lesson /> : (
          <main id="main-content" className="missing-lesson">
            <h1>Lesson not found</h1>
            <p><a href={lessonPath}>Go to Running Java</a></p>
          </main>
        )}
      </div>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
