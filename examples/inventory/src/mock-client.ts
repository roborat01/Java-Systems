import type { ImageChange, InventoryClient, Product, ProductInput, ProfileInput, SignUpInput, User } from './inventory';

type Credential = { salt: string; hash: string };
type Account = User & { credential: Credential };
type Database = { accounts: Account[]; products: Product[] };

const databaseKey = 'java-systems-inventory-v1';
const sessionKey = 'java-systems-inventory-session';
const maxImageBytes = 1024 * 1024;
const imageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

const sampleDatabase: Database = {
  accounts: [{
    id: 'demo-admin',
    username: 'admin',
    name: 'Demo Admin',
    email: 'admin@example.test',
    role: 'admin',
    imageUrl: null,
    credential: {
      salt: 'inventory-demo-admin',
      hash: '98439592c9f5f78c0d8771643979ee94be23ab4b0fe40140f699ac2edbd7894c',
    },
  }],
  products: [
    { id: 'demo-lamp', name: 'Studio desk lamp', sku: 'LGT-100', quantity: 18, description: 'Adjustable lamp for workstations.', imageUrl: null, updatedAt: '2026-01-03T12:00:00Z' },
    { id: 'demo-hub', name: 'USB-C hub', sku: 'ACC-240', quantity: 4, description: 'Six-port hub for shared desks.', imageUrl: null, updatedAt: '2026-01-02T12:00:00Z' },
    { id: 'demo-book', name: 'Field notebook', sku: 'STN-080', quantity: 32, description: 'Grid-paper notebook for inventory notes.', imageUrl: null, updatedAt: '2026-01-01T12:00:00Z' },
  ],
};

function readDatabase(): Database {
  const data = localStorage.getItem(databaseKey);
  return data ? JSON.parse(data) as Database : structuredClone(sampleDatabase);
}

function saveDatabase(database: Database) {
  try {
    localStorage.setItem(databaseKey, JSON.stringify(database));
  } catch (error) {
    if (error instanceof DOMException && error.name === 'QuotaExceededError') {
      throw new Error('This browser’s demo storage is full. Remove an image or try a smaller file.');
    }
    throw error;
  }
}

function publicUser({ credential: _credential, ...user }: Account): User {
  return user;
}

function sessionAccount(database: Database) {
  return database.accounts.find(account => account.id === sessionStorage.getItem(sessionKey));
}

function requireAccount(database: Database) {
  const account = sessionAccount(database);
  if (!account) throw new Error('Sign in to continue.');
  return account;
}

function requireAdmin(database: Database) {
  const account = requireAccount(database);
  if (account.role !== 'admin') throw new Error('Only admins can manage accounts.');
  return account;
}

async function hash(password: string, salt: string) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 600_000 }, key, 256,
  );
  return Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function makeCredential(password: string): Promise<Credential> {
  if (password.length < 8 || password.length > 128) {
    throw new Error('Use a password between 8 and 128 characters.');
  }
  const salt = crypto.randomUUID();
  return { salt, hash: await hash(password, salt) };
}

function validProfile(database: Database, input: ProfileInput, id?: string): ProfileInput {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();
  if (!name || name.length > 80) throw new Error('Enter a name of up to 80 characters.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (database.accounts.some(account => account.id !== id && account.email === email)) {
    throw new Error('This email address is already in use.');
  }
  return { name, email };
}

function addAccount(database: Database, input: SignUpInput, role: Account['role'], credential: Credential) {
  const username = input.username.trim().toLowerCase();
  if (!/^[a-z0-9_-]{3,32}$/.test(username)) throw new Error('Use 3–32 letters, numbers, hyphens, or underscores for the username.');
  if (database.accounts.some(account => account.username === username)) throw new Error('This username is already in use.');
  const account: Account = {
    ...validProfile(database, input),
    id: crypto.randomUUID(),
    username,
    role,
    imageUrl: null,
    credential,
  };
  database.accounts.push(account);
  saveDatabase(database);
  return account;
}

async function readImage(change?: ImageChange): Promise<string | null | undefined> {
  if (change === undefined) return;
  if (change === 'remove') return null;
  if (!imageTypes.has(change.type) || change.size === 0 || change.size > maxImageBytes) {
    throw new Error('Choose a JPEG, PNG, or WebP image up to 1 MiB.');
  }
  try {
    const image = await createImageBitmap(change);
    image.close();
  } catch {
    throw new Error('This image could not be opened.');
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('This image could not be read.'));
    reader.readAsDataURL(change);
  });
}

function validProduct(database: Database, input: ProductInput, id: string | null): ProductInput {
  const name = input.name.trim();
  const sku = input.sku.trim().toUpperCase();
  const description = input.description.trim();
  if (!name || name.length > 100) throw new Error('Enter a product name of up to 100 characters.');
  if (!/^[A-Z0-9][A-Z0-9._-]{0,31}$/.test(sku)) throw new Error('Enter an SKU of up to 32 letters, numbers, dots, hyphens, or underscores.');
  if (!Number.isInteger(input.quantity) || input.quantity < 0 || input.quantity > 1_000_000) {
    throw new Error('Enter a whole quantity between 0 and 1,000,000.');
  }
  if (description.length > 500) throw new Error('Keep the description under 501 characters.');
  if (database.products.some(product => product.id !== id && product.sku === sku)) {
    throw new Error('There is already a product with that SKU.');
  }
  return { name, sku, quantity: input.quantity, description };
}

// This local client simulates the boundary that the Java APIs will enforce on a server.
export const mockClient: InventoryClient = {
  async currentUser() {
    const account = sessionAccount(readDatabase());
    return account ? publicUser(account) : null;
  },
  async signIn(username, password) {
    const account = readDatabase().accounts.find(item => item.username === username.trim().toLowerCase());
    if (!account || await hash(password, account.credential.salt) !== account.credential.hash) {
      throw new Error('The username or password is incorrect.');
    }
    const current = readDatabase().accounts.find(item => item.id === account.id);
    if (!current || current.credential.hash !== account.credential.hash) {
      throw new Error('The username or password is incorrect.');
    }
    sessionStorage.setItem(sessionKey, current.id);
    return publicUser(current);
  },
  async signUp(input) {
    const credential = await makeCredential(input.password);
    const account = addAccount(readDatabase(), input, 'user', credential);
    sessionStorage.setItem(sessionKey, account.id);
    return publicUser(account);
  },
  async signOut() {
    sessionStorage.removeItem(sessionKey);
  },
  async updateProfile(input, image) {
    const imageUrl = await readImage(image);
    const database = readDatabase();
    const account = requireAccount(database);
    Object.assign(account, validProfile(database, input, account.id));
    if (imageUrl !== undefined) account.imageUrl = imageUrl;
    saveDatabase(database);
    return publicUser(account);
  },
  async listProducts() {
    const database = readDatabase();
    requireAccount(database);
    return database.products.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  async saveProduct(id, input, image) {
    const imageUrl = await readImage(image);
    const database = readDatabase();
    requireAccount(database);
    const index = id === null ? -1 : database.products.findIndex(product => product.id === id);
    if (id !== null && index === -1) throw new Error('This product no longer exists.');
    const product: Product = {
      ...validProduct(database, input, id),
      id: id ?? crypto.randomUUID(),
      imageUrl: imageUrl === undefined ? database.products[index]?.imageUrl ?? null : imageUrl,
      updatedAt: new Date().toISOString(),
    };
    if (index === -1) database.products.unshift(product);
    else database.products[index] = product;
    saveDatabase(database);
    return product;
  },
  async deleteProduct(id) {
    const database = readDatabase();
    requireAccount(database);
    if (!database.products.some(product => product.id === id)) throw new Error('This product no longer exists.');
    database.products = database.products.filter(product => product.id !== id);
    saveDatabase(database);
  },
  async listUsers() {
    const database = readDatabase();
    requireAdmin(database);
    return database.accounts.map(publicUser).sort((a, b) => a.username.localeCompare(b.username));
  },
  async createUser(input) {
    requireAdmin(readDatabase());
    const credential = await makeCredential(input.password);
    const database = readDatabase();
    requireAdmin(database);
    return publicUser(addAccount(database, input, input.role, credential));
  },
  async updateUser(id, input) {
    requireAdmin(readDatabase());
    const credential = input.password ? await makeCredential(input.password) : undefined;
    const database = readDatabase();
    const admin = requireAdmin(database);
    const account = database.accounts.find(item => item.id === id);
    if (!account) throw new Error('This account no longer exists.');
    if (admin.id === id && input.role !== 'admin') throw new Error('You cannot change your own admin role.');
    Object.assign(account, validProfile(database, input, id), { role: input.role });
    if (credential) account.credential = credential;
    saveDatabase(database);
    return publicUser(account);
  },
  async deleteUser(id) {
    const database = readDatabase();
    if (requireAdmin(database).id === id) throw new Error('You cannot delete your own account.');
    if (!database.accounts.some(account => account.id === id)) throw new Error('This account no longer exists.');
    database.accounts = database.accounts.filter(account => account.id !== id);
    saveDatabase(database);
  },
};
