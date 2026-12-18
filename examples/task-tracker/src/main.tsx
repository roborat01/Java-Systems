import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import { createHttpClient, signIn } from './http-client';
import type { AccountSession } from './http-client';
import { createMockClient, mockScenarios } from './mock-client';
import type { MockScenario } from './mock-client';
import { normalizeTitle, requiredTitle } from './tasks';
import type { Task, TaskClient } from './tasks';
import './styles.css';

type ListState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; tasks: Task[] };

type Change = { type: 'add'; title: string } | { type: 'complete'; task: Task };

function messageFrom(error: unknown) {
  if (error instanceof TypeError) return 'Could not reach the task service. Check that it is running.';
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

function Summary({ tasks }: { tasks: Task[] | undefined }) {
  const completed = tasks?.filter((task) => task.complete).length;

  return (
    <dl className="summary" aria-label="Task counts">
      <div><dt>Total tasks</dt><dd>{tasks?.length ?? '—'}</dd></div>
      <div><dt><span className="count-dot open-dot" aria-hidden="true" />Open</dt><dd>{tasks && completed !== undefined ? tasks.length - completed : '—'}</dd></div>
      <div><dt><span className="count-dot complete-dot" aria-hidden="true" />Completed</dt><dd>{completed ?? '—'}</dd></div>
    </dl>
  );
}

function TaskList({
  list,
  pending,
  onReload,
  onComplete,
}: {
  list: ListState;
  pending: Change | null;
  onReload: () => void;
  onComplete?: (task: Task) => void;
}) {
  return (
    <section className="panel tasks-panel" aria-labelledby="tasks-heading">
      <div className="panel-heading"><h2 id="tasks-heading">Tasks</h2></div>
      {list.status === 'loading' && (
        <div className="list-message" role="status"><span className="spinner" aria-hidden="true" />Loading tasks…</div>
      )}
      {list.status === 'error' && (
        <div className="list-message">
          <p role="alert"><strong>Tasks couldn’t load</strong><br />{list.message}</p>
          <button className="secondary" type="button" onClick={onReload}>Try again</button>
        </div>
      )}
      {list.status === 'ready' && (list.tasks.length === 0 ? (
        <div className="list-message" role="status">
          <strong>No tasks yet</strong>
          {onComplete && <span>Add a task to get started.</span>}
        </div>
      ) : (
        <ul className="tasks">
          {list.tasks.map((task) => {
            const isSaving = pending?.type === 'complete' && pending.task.id === task.id;
            return (
              <li className={task.complete ? 'task completed' : 'task'} key={task.id}>
                <span className="task-mark" aria-hidden="true">{task.complete && <span className="check" />}</span>
                <span className="task-title">{task.title}</span>
                {task.complete ? <span className="done-label">Done</span> : onComplete ? (
                  <button
                    className="secondary"
                    type="button"
                    aria-label={`Mark ${task.title} complete`}
                    disabled={pending !== null}
                    onClick={() => onComplete(task)}
                  >
                    {isSaving ? 'Saving…' : 'Mark done'}
                  </button>
                ) : <span className="open-label">Open</span>}
              </li>
            );
          })}
        </ul>
      ))}
    </section>
  );
}

function TaskBoard({ client, readOnly }: { client: TaskClient; readOnly: boolean }) {
  const [list, setList] = useState<ListState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [title, setTitle] = useState('');
  const [titleError, setTitleError] = useState('');
  const [actionError, setActionError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [pending, setPending] = useState<Change | null>(null);
  const titleInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    client.list(controller.signal).then(
      (tasks) => {
        if (!controller.signal.aborted) setList({ status: 'ready', tasks });
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setList({ status: 'error', message: messageFrom(error) });
      },
    );
    return () => controller.abort();
  }, [attempt, client]);

  function reload() {
    setList({ status: 'loading' });
    setAttempt((count) => count + 1);
  }

  async function save(change: Change) {
    if (list.status !== 'ready' || pending) return;

    setPending(change);
    setActionError('');
    setFeedback('');

    try {
      const task = change.type === 'add'
        ? await client.add(change.title)
        : await client.complete(change.task.id);

      setList((current) => {
        if (current.status !== 'ready') return current;
        const tasks = change.type === 'add'
          ? [task, ...current.tasks]
          : current.tasks.map((oldTask) => oldTask.id === task.id ? task : oldTask);
        return { status: 'ready', tasks };
      });

      if (change.type === 'add') setTitle('');
      setFeedback(change.type === 'add' ? 'Task added.' : 'Task marked complete.');
    } catch (error) {
      setActionError(messageFrom(error));
    } finally {
      setPending(null);
    }
  }

  function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalized = normalizeTitle(title);
    if (!normalized) {
      setTitleError(requiredTitle);
      titleInput.current?.focus();
      return;
    }
    setTitleError('');
    void save({ type: 'add', title: normalized });
  }

  return (
    <>
      <Summary tasks={list.status === 'ready' ? list.tasks : undefined} />
      <div className="board-content">
        {!readOnly && <section className="panel add-panel" aria-labelledby="add-heading">
          <h2 id="add-heading">Add a task</h2>
          <form onSubmit={add}>
            <label htmlFor="task-title">Task title</label>
            <div className="form-row">
              <input
                id="task-title"
                ref={titleInput}
                type="text"
                placeholder="e.g. Read about Java interfaces"
                required
                aria-invalid={titleError ? true : undefined}
                aria-describedby={titleError ? 'task-title-error' : undefined}
                value={title}
                readOnly={pending?.type === 'add'}
                onChange={(event) => {
                  setTitle(event.currentTarget.value);
                  setTitleError('');
                }}
              />
              <button className="primary" type="submit" disabled={list.status !== 'ready' || pending !== null}>
                <span aria-hidden="true">+</span> {pending?.type === 'add' ? 'Adding…' : 'Add task'}
              </button>
            </div>
            {titleError && <p className="action-error" id="task-title-error" role="alert">{titleError}</p>}
          </form>
        </section>}
        {actionError && <p className="action-error action-feedback" role="alert">{actionError}</p>}
        <div className={feedback ? 'action-feedback success' : 'sr-only'} role="status">{feedback}</div>
        <TaskList
          list={list}
          pending={pending}
          onReload={reload}
          onComplete={readOnly ? undefined : (task) => void save({ type: 'complete', task })}
        />
      </div>
    </>
  );
}

const dataSource = import.meta.env.VITE_TASK_DATA_SOURCE;
const accountMode = dataSource === 'account-api';
const readOnlyMode = dataSource === 'read-only-api';
const mockMode = dataSource !== 'api' && !accountMode && !readOnlyMode;
const apiBaseUrl = import.meta.env.VITE_TASK_API_BASE_URL?.trim()
  || (readOnlyMode ? 'http://localhost:8089' : 'http://localhost:8080');
const modeLabel = mockMode ? 'Mock mode' : readOnlyMode ? 'Read-only API' : 'Java API';

function SignIn({ onSignIn, notice }: { onSignIn: (session: AccountSession) => void; notice: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    setPending(true);
    setError('');

    try {
      onSignIn(await signIn(apiBaseUrl, String(values.get('username')).trim(), String(values.get('password'))));
    } catch (failure) {
      setError(messageFrom(failure));
    } finally {
      form.reset();
      setPending(false);
    }
  }

  return (
    <section className="panel sign-in-panel" aria-labelledby="sign-in-heading">
      <h1 id="sign-in-heading">Sign in</h1>
      <p>Use the account configured on your task server.</p>
      {notice && <p role="status">{notice}</p>}
      <form onSubmit={submit}>
        <label htmlFor="username">Username</label>
        <input id="username" name="username" autoComplete="username" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required />
        {error && <p className="action-error" role="alert">{error}</p>}
        <button className="primary" type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </section>
  );
}

function App() {
  const [scenario, setScenario] = useState<MockScenario>('sample');
  const [{ session, notice }, setAccount] = useState<{ session: AccountSession | null; notice: string }>({
    session: null,
    notice: '',
  });
  const client = useMemo(() => {
    if (mockMode) return createMockClient(scenario);
    return createHttpClient(apiBaseUrl, session ? {
      accessToken: session.accessToken,
      onUnauthorized: () => {
        setAccount((current) => current.session === session
          ? { session: null, notice: 'Your session ended. Sign in again to continue.' }
          : current);
      },
    } : undefined);
  }, [scenario, session]);

  function updateSession(account: AccountSession | null) {
    setAccount({ session: account, notice: '' });
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to tasks</a>
      <header className="site-header">
        <div className="header-content">
          <div className="brand"><span className="brand-mark" aria-hidden="true"><span className="check" /></span>Task tracker</div>
          {session ? (
            <div className="account-menu">
              <span>{session.username}</span>
              <button className="sign-out" type="button" onClick={() => updateSession(null)}>Sign out</button>
            </div>
          ) : <span className="mode"><span className="mode-dot" aria-hidden="true" />{modeLabel}</span>}
        </div>
      </header>
      <main id="main-content" className="dashboard">
        {accountMode && !session ? (
          <SignIn onSignIn={updateSession} notice={notice} />
        ) : (
          <>
            <h1>My tasks</h1>
            <div className="board-layout">
              <TaskBoard key={scenario} client={client} readOnly={readOnlyMode} />
              {mockMode && (
                <aside className="panel mock-panel" aria-labelledby="mock-heading">
                  <h2 id="mock-heading">Mock responses</h2>
                  <p>Switching scenarios resets the demo tasks.</p>
                  <div className="scenarios">
                    {mockScenarios.map(({ id, label, detail }) => (
                      <button
                        className="scenario"
                        key={id}
                        type="button"
                        aria-pressed={scenario === id}
                        aria-label={label}
                        aria-describedby={`scenario-${id}`}
                        onClick={() => setScenario(id)}
                      >
                        <span className="scenario-dot" aria-hidden="true" />
                        <span><strong>{label}</strong><small id={`scenario-${id}`}>{detail}</small></span>
                      </button>
                    ))}
                  </div>
                </aside>
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
