import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthForm, messageFrom, ProductForm, ProfileForm, UserForm } from './forms';
import { httpClient } from './http-client';
import type { Product, User } from './inventory';
import { mockClient } from './mock-client';
import './styles.css';

const formatNumber = new Intl.NumberFormat('en');
const apiMode = import.meta.env.VITE_INVENTORY_SOURCE === 'api';
const client = apiMode ? httpClient : mockClient;

function currentPath() {
  return window.location.hash.slice(1) || '/';
}

function go(path: string) {
  window.location.hash = path;
}

function usePath() {
  const [path, setPath] = useState(currentPath);
  useEffect(() => {
    function updatePath() { setPath(currentPath()); }
    window.addEventListener('hashchange', updatePath);
    return () => window.removeEventListener('hashchange', updatePath);
  }, []);
  return path;
}

function Brand() {
  return <span className="brand"><span className="brand-icon" aria-hidden="true"><i /><i /><i /><i /></span>Inventory</span>;
}

function Photo({ label, url, kind = 'product', decorative = false }: {
  label: string; url: string | null; kind?: 'product' | 'user'; decorative?: boolean;
}) {
  const initials = label.split(/\s+/).slice(0, 2).map(word => word[0]?.toUpperCase()).join('');
  return url ? <img className={`photo ${kind}`} src={url} alt={decorative ? '' : label} /> :
    <span className={`photo ${kind}`} aria-hidden="true">{initials}</span>;
}

function PageHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <header className="page-heading">
      <div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>
      {children && <div className="page-actions">{children}</div>}
    </header>
  );
}

function SignIn({ path, onSignIn }: { path: string; onSignIn: (user: User) => void }) {
  const signup = path === '/sign-up';
  return (
    <main className="auth-page">
      <section className="panel auth-panel">
        <Brand />
        <h1>{signup ? 'Create an account' : 'Sign in'}</h1>
        <p>{signup ? 'Create a user account for the shared inventory.' : 'Open the shared inventory or create an account to try it.'}</p>
        <AuthForm
          key={String(signup)}
          signup={signup}
          signIn={async (username, password) => { onSignIn(await client.signIn(username, password)); go('/'); }}
          signUp={async input => { onSignIn(await client.signUp(input)); go('/'); }}
        />
        <p className="auth-links">{signup ? <a href="#/sign-in">Back to sign in</a> : <a href="#/sign-up">Create an account</a>}</p>
        {!apiMode && (
          <div className="demo-note">{signup ? 'Use sample details for this local demo.' : <>Local demo admin <code>admin</code> / <code>admin</code></>}</div>
        )}
      </section>
    </main>
  );
}

function StockBadge({ quantity }: { quantity: number }) {
  const state = quantity === 0 ? 'Out of stock' : quantity <= 5 ? 'Low stock' : 'In stock';
  return <span className={`badge ${quantity === 0 ? 'out' : quantity <= 5 ? 'low' : 'stock'}`}>{state}</span>;
}

function ProductTable({ products, title }: { products: Product[]; title: string }) {
  if (products.length === 0) return <p className="empty">No products to display.</p>;
  return (
    <div className="table-region" role="region" aria-label={title} tabIndex={0}>
      <table>
        <thead><tr><th scope="col">Product</th><th scope="col">SKU</th><th scope="col">Quantity</th><th scope="col">Stock</th></tr></thead>
        <tbody>
          {products.map(product => (
            <tr key={product.id}>
              <th scope="row"><a className="product-link" href={`#/products/${product.id}`}>
                <Photo label={product.name} url={product.imageUrl} decorative />{product.name}
              </a></th>
              <td className="sku">{product.sku}</td>
              <td>{formatNumber.format(product.quantity)}</td>
              <td><StockBadge quantity={product.quantity} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({ products }: { products: Product[] }) {
  const entries = [
    ['Products', products.length],
    ['Units in stock', products.reduce((total, product) => total + product.quantity, 0)],
    ['Low or out of stock', products.filter(product => product.quantity <= 5).length],
  ] as const;
  return (
    <>
      <PageHeading title="Dashboard" subtitle="Stock levels and recent changes across the shared inventory.">
        <a className="button primary" href="#/products/new">Add product</a>
      </PageHeading>
      <dl className="metrics">
        {entries.map(([label, value]) => <div className="panel" key={label}><dt>{label}</dt><dd>{formatNumber.format(value)}</dd></div>)}
      </dl>
      <section className="panel">
        <div className="section-heading"><h2>Recently updated</h2><a href="#/products">View all products</a></div>
        <ProductTable products={products.slice(0, 5)} title="Recently updated products" />
      </section>
    </>
  );
}

function Products({ products }: { products: Product[] }) {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const matching = products.filter(product => `${product.name} ${product.sku}`.toLowerCase().includes(search));
  return (
    <>
      <PageHeading title="Products" subtitle="Browse, search, and manage shared stock.">
        <a className="button primary" href="#/products/new">Add product</a>
      </PageHeading>
      <section className="panel">
        <div className="section-heading">
          <label className="search">Search products<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name or SKU" /></label>
          <span className="muted">{matching.length} {matching.length === 1 ? 'product' : 'products'}</span>
        </div>
        <ProductTable products={matching} title="Inventory products" />
      </section>
    </>
  );
}

function Users({ users, viewer }: { users: User[]; viewer: User }) {
  return (
    <>
      <PageHeading title="Users" subtitle="Manage accounts and inventory permissions.">
        <a className="button primary" href="#/users/new">Add user</a>
      </PageHeading>
      <section className="panel table-region" aria-label="Inventory user accounts" tabIndex={0}>
        <table>
          <thead><tr><th scope="col">Name</th><th scope="col">Username</th><th scope="col">Email</th><th scope="col">Role</th><th scope="col">Actions</th></tr></thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <th scope="row">{user.name}{user.id === viewer.id && <span className="muted"> (you)</span>}</th>
                <td>{user.username}</td><td>{user.email}</td><td><span className={`badge ${user.role === 'admin' ? 'stock' : 'neutral'}`}>{user.role}</span></td>
                <td><a href={`#/users/${user.id}/edit`} aria-label={`Edit user ${user.username}`}>Edit</a></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}

type Data = { products: Product[]; users: User[] };

function Workspace({ path, user, onUserChange, onSignOut }: {
  path: string; user: User; onUserChange: (user: User) => void; onSignOut: () => void;
}) {
  const [data, setData] = useState<Data | null>(null);
  const [loadError, setLoadError] = useState('');
  const [feedback, setFeedback] = useState<{ error: boolean; text: string } | null>(null);
  const [removing, setRemoving] = useState(false);
  const admin = user.role === 'admin';

  useEffect(() => {
    let active = true;
    function load() {
      setLoadError('');
      Promise.all([client.listProducts(), admin ? client.listUsers() : Promise.resolve([])])
        .then(([products, users]) => { if (active) setData({ products, users }); })
        .catch(error => { if (active) setLoadError(messageFrom(error)); });
    }
    load();
    window.addEventListener('storage', load);
    return () => {
      active = false;
      window.removeEventListener('storage', load);
    };
  }, [admin]);

  async function remove(label: string, operation: () => Promise<void>, next: string) {
    if (removing || !window.confirm(`Delete ${label}?`)) return;
    setRemoving(true);
    try {
      await operation();
      go(next);
      setFeedback({ error: false, text: `${label} deleted.` });
    } catch (error) {
      setFeedback({ error: true, text: messageFrom(error) });
    } finally {
      setRemoving(false);
    }
  }

  function changeData(update: (before: Data) => Data) {
    setData(before => before && update(before));
  }

  function renderPage() {
    if (loadError) return <p className="error" role="alert">{loadError} <button type="button" onClick={() => window.location.reload()}>Retry</button></p>;
    if (!data) return <p role="status">Loading inventory…</p>;
    const { products, users } = data;
    if (path === '/') return <Dashboard products={products} />;
    if (path === '/profile') return (
      <>
        <PageHeading title="Profile" subtitle="Manage your name, email, and profile image." />
        <section className="panel form-panel">
          <ProfileForm user={user} onSave={async (input, image) => {
            const updated = await client.updateProfile(input, image);
            onUserChange(updated);
            changeData(before => ({ ...before, users: before.users.map(item => item.id === updated.id ? updated : item) }));
            setFeedback({ error: false, text: 'Profile updated.' });
          }} />
        </section>
      </>
    );
    if (path === '/products') return <Products products={products} />;

    const productRoute = path.match(/^\/products\/([^/]+)(\/edit)?$/);
    const product = products.find(item => item.id === productRoute?.[1]);
    if (path === '/products/new' || (product && productRoute?.[2])) return (
      <>
        <PageHeading title={product ? 'Edit product' : 'Add product'} />
        <section className="panel form-panel">
          <ProductForm key={product?.id ?? 'new'} product={product} onSave={async (input, image) => {
            const saved = await client.saveProduct(product?.id ?? null, input, image);
            changeData(before => ({ ...before, products: [saved, ...before.products.filter(item => item.id !== saved.id)] }));
            go(`/products/${saved.id}`);
            setFeedback({ error: false, text: product ? 'Product updated.' : 'Product added.' });
          }} />
        </section>
      </>
    );
    if (product) return (
      <>
        <a className="back-link" href="#/products">← Products</a>
        <PageHeading title={product.name}>
          <a className="button primary" href={`#/products/${product.id}/edit`}>Edit product</a>
          <button type="button" className="button danger" disabled={removing} onClick={() => void remove(product.name, async () => {
            await client.deleteProduct(product.id);
            changeData(before => ({ ...before, products: before.products.filter(item => item.id !== product.id) }));
          }, '/products')}>Delete product</button>
        </PageHeading>
        <section className="panel product-detail">
          <Photo label={product.name} url={product.imageUrl} />
          <div>
            <StockBadge quantity={product.quantity} />
            <dl><dt>SKU</dt><dd>{product.sku}</dd><dt>Quantity</dt><dd>{formatNumber.format(product.quantity)}</dd></dl>
            {product.description && <p>{product.description}</p>}
          </div>
        </section>
      </>
    );

    if (path === '/users' || path.startsWith('/users/')) {
      if (!admin) return <PageHeading title="Access denied" subtitle="Only admins can manage user accounts." />;
      if (path === '/users') return <Users users={users} viewer={user} />;
      const accountRoute = path.match(/^\/users\/([^/]+)\/edit$/);
      const account = users.find(item => item.id === accountRoute?.[1]);
      if (account || path === '/users/new') return (
        <>
          <PageHeading title={account ? 'Edit user' : 'Add user'}>
            {account && account.id !== user.id && <button type="button" className="button danger" disabled={removing} onClick={() => void remove(account.username, async () => {
              await client.deleteUser(account.id);
              changeData(before => ({ ...before, users: before.users.filter(item => item.id !== account.id) }));
            }, '/users')}>Delete user</button>}
          </PageHeading>
          <section className="panel form-panel">
            <UserForm
              key={account?.id ?? 'new'}
              user={account}
              self={account?.id === user.id}
              create={async input => {
                const created = await client.createUser(input);
                changeData(before => ({ ...before, users: [...before.users, created].sort((a, b) => a.username.localeCompare(b.username)) }));
                go('/users');
                setFeedback({ error: false, text: 'User created.' });
              }}
              update={async input => {
                if (!account) return;
                const updated = await client.updateUser(account.id, input);
                if (updated.id === user.id) onUserChange(updated);
                changeData(before => ({ ...before, users: before.users.map(item => item.id === updated.id ? updated : item) }));
                go('/users');
                setFeedback({ error: false, text: 'User updated.' });
              }}
            />
          </section>
        </>
      );
    }
    return <PageHeading title="Page not found"><a className="button" href="#/">Dashboard</a></PageHeading>;
  }

  const destinations = [
    { href: '/', label: 'Dashboard', mark: '▦' },
    { href: '/products', label: 'Products', mark: '▤' },
    { href: '/profile', label: 'Profile', mark: '◉' },
    ...(admin ? [{ href: '/users', label: 'Users', mark: '◎' }] : []),
  ];
  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand-link" href="#/"><Brand /></a>
        <nav aria-label="Inventory">
          {destinations.map(({ href, label, mark }) => (
            <a key={href} href={`#${href}`} aria-current={path === href || path.startsWith(`${href}/`) ? 'page' : undefined} onClick={() => setFeedback(null)}>
              <span aria-hidden="true">{mark}</span>{label}
            </a>
          ))}
        </nav>
        <div className="account">
          <Photo label={user.name} url={user.imageUrl} kind="user" decorative />
          <span><strong>{user.name}</strong><small>{user.role === 'admin' ? 'Admin' : 'User'}</small></span>
          <button type="button" className="text-button" onClick={() => {
            void client.signOut().then(() => { onSignOut(); go('/sign-in'); }).catch(error => setFeedback({ error: true, text: messageFrom(error) }));
          }}>Sign out</button>
        </div>
      </aside>
      <main className="workspace">
        <div className="workspace-top"><span>Inventory workspace</span><span className="badge neutral">{apiMode ? 'Java API' : 'Local demo'}</span></div>
        {feedback && <div className={feedback.error ? 'error notice' : 'success notice'} role={feedback.error ? 'alert' : 'status'}>
          {feedback.text} <button type="button" className="text-button" onClick={() => setFeedback(null)}>Dismiss</button>
        </div>}
        {renderPage()}
      </main>
    </div>
  );
}

function App() {
  const [user, setUser] = useState<User | null | undefined>();
  const [error, setError] = useState('');
  const path = usePath();
  useEffect(() => {
    function refreshSession() {
      client.currentUser().then(setUser).catch(failure => setError(messageFrom(failure)));
    }
    function endSession() {
      setUser(null);
      go('/sign-in');
    }
    refreshSession();
    window.addEventListener('storage', refreshSession);
    window.addEventListener('inventory-session-ended', endSession);
    return () => {
      window.removeEventListener('storage', refreshSession);
      window.removeEventListener('inventory-session-ended', endSession);
    };
  }, []);
  if (error) return <main className="auth-page"><p className="error" role="alert">{error}</p></main>;
  if (user === undefined) return <main className="auth-page"><p role="status">Loading inventory…</p></main>;
  if (!user) return <SignIn path={path} onSignIn={setUser} />;
  return <Workspace key={user.id} path={path === '/sign-in' || path === '/sign-up' ? '/' : path} user={user} onUserChange={setUser} onSignOut={() => setUser(null)} />;
}

createRoot(document.getElementById('root')!).render(<App />);
