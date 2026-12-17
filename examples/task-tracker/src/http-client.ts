import type { Task, TaskClient } from './tasks';

const tasksPath = '/api/tasks';

function isTask(value: unknown): value is Task {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'number'
    && Number.isInteger(value.id) && value.id > 0 && value.id <= 2147483647
    && 'title' in value && typeof value.title === 'string'
    && 'complete' in value && typeof value.complete === 'boolean';
}

function errorMessage(body: unknown) {
  if (typeof body === 'object' && body !== null && 'error' in body
    && typeof body.error === 'object' && body.error !== null && 'message' in body.error
    && typeof body.error.message === 'string') {
    return body.error.message;
  }
}

function apiOrigin(baseUrl: string) {
  return baseUrl.replace(/\/+$/, '');
}

export type AccountSession = {
  username: string;
  accessToken: string;
};

export async function signIn(baseUrl: string, username: string, password: string): Promise<AccountSession> {
  const response = await fetch(apiOrigin(baseUrl) + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const body: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    throw new Error(errorMessage(body) ?? 'Sign-in failed. Try again.');
  }
  if (!body || typeof body !== 'object'
    || !('username' in body) || typeof body.username !== 'string'
    || !('accessToken' in body) || typeof body.accessToken !== 'string' || !body.accessToken) {
    throw new Error('The task service returned an invalid session.');
  }
  return { username: body.username, accessToken: body.accessToken };
}

export function createHttpClient(
  baseUrl: string,
  account?: { accessToken: string; onUnauthorized: () => void },
): TaskClient {
  const origin = apiOrigin(baseUrl);

  async function request(path: string, options?: RequestInit): Promise<unknown> {
    const headers = new Headers(options?.headers);
    if (account) headers.set('Authorization', `Bearer ${account.accessToken}`);
    const response = await fetch(origin + path, { ...options, headers });
    const body: unknown = await response.json().catch(() => undefined);

    if (!response.ok) {
      if (response.status === 401) account?.onUnauthorized();
      throw new Error(errorMessage(body) ?? `The task service returned HTTP ${response.status}.`);
    }
    return body;
  }

  async function write(path: string, method: 'POST' | 'PATCH', body: object) {
    const task = await request(path, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!isTask(task)) throw new Error('The task service returned an invalid task.');
    return task;
  }

  return {
    async list(signal) {
      const tasks = await request(tasksPath, { signal });
      if (!Array.isArray(tasks) || !tasks.every(isTask)) {
        throw new Error('The task service returned an invalid task list.');
      }
      return tasks;
    },
    add: (title) => write(tasksPath, 'POST', { title }),
    complete: (id) => write(`${tasksPath}/${id}`, 'PATCH', { complete: true }),
  };
}
