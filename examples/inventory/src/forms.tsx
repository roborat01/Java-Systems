import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import type { ImageChange, Product, ProductInput, ProfileInput, Role, SignUpInput, User, UserInput } from './inventory';

export function messageFrom(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.';
}

function field(form: FormData, name: string) {
  return String(form.get(name) ?? '');
}

function profileFields(form: FormData): ProfileInput {
  return { name: field(form, 'name'), email: field(form, 'email') };
}

function accountFields(form: FormData): SignUpInput {
  return { ...profileFields(form), username: field(form, 'username'), password: field(form, 'password') };
}

function ProfileFields({ user }: { user?: User }) {
  return (
    <>
      <label>Full name<input name="name" defaultValue={user?.name} autoComplete="name" required maxLength={80} /></label>
      <label>Email<input name="email" type="email" defaultValue={user?.email} autoComplete="email" required maxLength={254} /></label>
    </>
  );
}

function PhotoInput({ label, imageUrl, value, onChange }: {
  label: string;
  imageUrl?: string | null;
  value: ImageChange;
  onChange: (value: ImageChange) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!(value instanceof File)) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(value);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [value]);

  const source = value === 'remove' ? null : preview ?? imageUrl;
  return (
    <div className="photo-field">
      {source && <img src={source} alt={`${label} preview`} />}
      <div>
        <label>{label}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event => {
          const file = event.currentTarget.files?.[0];
          if (file) onChange(file);
          event.currentTarget.value = '';
        }} /></label>
        <small>{value instanceof File ? `Selected: ${value.name}` : 'JPEG, PNG or WebP, up to 1 MiB'}</small>
        {source && <button className="text-button" type="button" onClick={() => onChange(imageUrl ? 'remove' : undefined)}>Remove image</button>}
      </div>
    </div>
  );
}

function Form({ children, label, pendingLabel, onSubmit, cancel }: {
  children: ReactNode;
  label: string;
  pendingLabel?: string;
  onSubmit: (data: FormData) => Promise<void>;
  cancel?: string;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    setError('');
    setPending(true);
    try {
      await onSubmit(data);
    } catch (failure) {
      setError(messageFrom(failure));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={pending}>
        {children}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="button primary" type="submit">{pending ? pendingLabel ?? 'Saving…' : label}</button>
          {cancel && <a className="button" href={cancel}>Cancel</a>}
        </div>
      </fieldset>
    </form>
  );
}

export function AuthForm({ signup, signIn, signUp }: {
  signup: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signUp: (data: SignUpInput) => Promise<void>;
}) {
  return (
    <Form
      label={signup ? 'Create account' : 'Sign in'}
      pendingLabel={signup ? 'Creating account…' : 'Signing in…'}
      onSubmit={data => signup ? signUp(accountFields(data)) : signIn(field(data, 'username'), field(data, 'password'))}
    >
      {signup && <ProfileFields />}
      <label>Username<input name="username" autoComplete="username" required maxLength={32} /></label>
      <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 8 : undefined} maxLength={128} /></label>
    </Form>
  );
}

export function ProfileForm({ user, onSave }: { user: User; onSave: (data: ProfileInput, image: ImageChange) => Promise<void> }) {
  const [image, setImage] = useState<ImageChange>();
  return (
    <Form label="Save profile" onSubmit={async data => {
      await onSave(profileFields(data), image);
      setImage(undefined);
    }}>
      <ProfileFields user={user} />
      <label>Username<input value={user.username} readOnly /></label>
      <PhotoInput label="Profile image" imageUrl={user.imageUrl} value={image} onChange={setImage} />
    </Form>
  );
}

export function ProductForm({ product, onSave }: {
  product?: Product;
  onSave: (data: ProductInput, image: ImageChange) => Promise<void>;
}) {
  const [image, setImage] = useState<ImageChange>();
  return (
    <Form label={product ? 'Save product' : 'Add product'} cancel={product ? `#/products/${product.id}` : '#/products'} onSubmit={data => onSave({
      name: field(data, 'name'),
      sku: field(data, 'sku'),
      quantity: Number(field(data, 'quantity')),
      description: field(data, 'description'),
    }, image)}>
      <label>Product name<input name="name" defaultValue={product?.name} required maxLength={100} /></label>
      <div className="field-row">
        <label>SKU<input name="sku" defaultValue={product?.sku} required maxLength={32} /></label>
        <label>Quantity<input name="quantity" type="number" defaultValue={product?.quantity ?? 0} min={0} max={1_000_000} step={1} required /></label>
      </div>
      <label>Description<textarea name="description" defaultValue={product?.description} rows={4} maxLength={500} /></label>
      <PhotoInput label="Product image" imageUrl={product?.imageUrl} value={image} onChange={setImage} />
    </Form>
  );
}

export function UserForm({ user, self, create, update }: {
  user?: User;
  self: boolean;
  create: (data: SignUpInput & { role: Role }) => Promise<void>;
  update: (data: UserInput) => Promise<void>;
}) {
  return (
    <Form label={user ? 'Save user' : 'Create user'} cancel="#/users" onSubmit={data => {
      const role = self && user ? user.role : field(data, 'role') === 'admin' ? 'admin' : 'user';
      if (!user) return create({ ...accountFields(data), role });
      return update({ ...profileFields(data), role, password: field(data, 'password') || undefined });
    }}>
      <ProfileFields user={user} />
      <label>Username<input name="username" defaultValue={user?.username} autoComplete="off" readOnly={Boolean(user)} required maxLength={32} /></label>
      <label>Role<select name="role" defaultValue={user?.role ?? 'user'} disabled={self}><option value="user">User</option><option value="admin">Admin</option></select></label>
      <label>{user ? 'New password (optional)' : 'Password'}<input name="password" type="password" autoComplete="new-password" required={!user} minLength={8} maxLength={128} /></label>
    </Form>
  );
}
