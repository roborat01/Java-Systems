export type Task = {
  id: number;
  title: string;
  complete: boolean;
};

export interface TaskClient {
  list(signal?: AbortSignal): Promise<Task[]>;
  add(title: string): Promise<Task>;
  complete(id: number): Promise<Task>;
}

export const requiredTitle = 'A task title is required.';

export function normalizeTitle(title: string) {
  return title.replace(/^[ \t\r\n]+|[ \t\r\n]+$/g, '');
}
