CREATE TABLE accounts (
    username VARCHAR(32) PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE tasks (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_username VARCHAR(32) NOT NULL REFERENCES accounts (username),
    title TEXT NOT NULL CHECK (length(title) > 0),
    complete BOOLEAN NOT NULL DEFAULT FALSE
);
