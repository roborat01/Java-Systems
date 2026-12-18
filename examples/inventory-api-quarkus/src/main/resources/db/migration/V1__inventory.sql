CREATE TABLE accounts (
    id uuid PRIMARY KEY,
    username varchar(32) NOT NULL UNIQUE,
    name varchar(80) NOT NULL,
    email varchar(254) NOT NULL UNIQUE,
    role varchar(5) NOT NULL CHECK (role IN ('user', 'admin')),
    password_salt bytea NOT NULL,
    password_hash bytea NOT NULL,
    image_id uuid
);

CREATE TABLE sessions (
    token_hash bytea PRIMARY KEY,
    account_id uuid NOT NULL REFERENCES accounts(id) ON DELETE CASCADE,
    expires_at timestamptz NOT NULL
);
CREATE INDEX sessions_account_id_idx ON sessions(account_id);
CREATE INDEX sessions_expires_at_idx ON sessions(expires_at);

CREATE TABLE products (
    id uuid PRIMARY KEY,
    name varchar(100) NOT NULL,
    sku varchar(32) NOT NULL UNIQUE,
    quantity integer NOT NULL CHECK (quantity BETWEEN 0 AND 1000000),
    description varchar(500) NOT NULL,
    image_id uuid,
    updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_recent_idx ON products(updated_at DESC, id);
