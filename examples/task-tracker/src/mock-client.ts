import { normalizeTitle, requiredTitle } from './tasks';
import type { Task, TaskClient } from './tasks';

export const mockScenarios = [
  { id: 'sample', label: 'Sample tasks', detail: 'Two open and one completed' },
  { id: 'empty', label: 'Empty list', detail: 'Start with a clean board' },
  { id: 'error', label: 'Load error', detail: 'Fail the first list request' },
] as const;

export type MockScenario = typeof mockScenarios[number]['id'];

const seedTasks: Task[] = [
  { id: 3, title: 'Run the Java examples', complete: false },
  { id: 2, title: 'Review classes and objects', complete: false },
  { id: 1, title: 'Install the JDK', complete: true },
];

function waitForMockResponse() {
  return new Promise<void>((resolve) => setTimeout(resolve, 350));
}

export function createMockClient(scenario: MockScenario): TaskClient {
  const tasks = scenario === 'empty' ? [] : [...seedTasks];
  let nextId = (tasks[0]?.id ?? 0) + 1;
  let failNextList = scenario === 'error';

  return {
    async list(signal) {
      await waitForMockResponse();
      signal?.throwIfAborted();

      if (failNextList) {
        failNextList = false;
        throw new Error('The sample request failed. Try again to reload the tasks.');
      }
      return [...tasks];
    },
    async add(value) {
      await waitForMockResponse();
      const title = normalizeTitle(value);
      if (!title) throw new Error(requiredTitle);

      const task = { id: nextId++, title, complete: false };
      tasks.unshift(task);
      return task;
    },
    async complete(id) {
      await waitForMockResponse();
      const index = tasks.findIndex((task) => task.id === id);
      const existing = tasks[index];
      if (!existing) throw new Error('Task not found.');

      const task = { ...existing, complete: true };
      tasks[index] = task;
      return task;
    },
  };
}
