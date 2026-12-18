import type { ImageChange, InventoryClient, Product, User } from './inventory';

type Problem = { error?: { code?: string; message?: string } };

function json(method: string, value: object): RequestInit {
  return { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) };
}

function form(method: string, values: Record<string, string | number>, image?: ImageChange): RequestInit {
  const body = new FormData();
  for (const [key, value] of Object.entries(values)) body.set(key, String(value));
  if (image === 'remove') body.set('removeImage', 'true');
  else if (image) body.set('image', image);
  return { method, body };
}

async function request<T>(path: string, init?: RequestInit, signedOut?: () => T): Promise<T> {
  const response = await fetch(`/api${path}`, { ...init, credentials: 'same-origin' });
  if (response.status === 401 && signedOut) return signedOut();
  if (!response.ok) {
    const problem = await response.json().catch(() => null) as Problem | null;
    if (response.status === 401 && problem?.error?.code === 'SIGN_IN_REQUIRED') {
      window.dispatchEvent(new Event('inventory-session-ended'));
    }
    throw new Error(problem?.error?.message ?? `Inventory request failed (${response.status}).`);
  }
  return response.status === 204 ? undefined as T : await response.json() as T;
}

export const httpClient: InventoryClient = {
  currentUser: () => request<User | null>('/session', undefined, () => null),
  signIn: (username, password) => request<User>('/session', json('POST', { username, password })),
  signUp: input => request<User>('/signup', json('POST', input)),
  signOut: () => request<void>('/session', { method: 'DELETE' }),
  updateProfile: (input, image) => request<User>('/profile', form('PUT', input, image)),
  listProducts: () => request<Product[]>('/products'),
  saveProduct: (id, input, image) => id
    ? request<Product>(`/products/${encodeURIComponent(id)}`, form('PUT', input, image))
    : request<Product>('/products', form('POST', input, image)),
  deleteProduct: id => request<void>(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  listUsers: () => request<User[]>('/users'),
  createUser: input => request<User>('/users', json('POST', input)),
  updateUser: (id, input) => request<User>(`/users/${encodeURIComponent(id)}`, json('PUT', input)),
  deleteUser: id => request<void>(`/users/${encodeURIComponent(id)}`, { method: 'DELETE' }),
};
