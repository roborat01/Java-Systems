BEGIN;
CREATE TEMP TABLE fetch_account (id integer PRIMARY KEY);
CREATE TEMP TABLE fetch_session (id integer PRIMARY KEY, account_id integer REFERENCES fetch_account(id));
INSERT INTO fetch_account VALUES (1), (2), (3);
INSERT INTO fetch_session VALUES (10, 1), (11, 1), (12, 3);

-- One request to list the accounts, then one count for each account.
SELECT 'Accounts: ' || string_agg(id::text, ', ' ORDER BY id) FROM fetch_account;
SELECT format(
    'SELECT %L || count(*) FROM fetch_session WHERE account_id = %L',
    'Per account ' || id || ': ', id
)
FROM fetch_account ORDER BY id \gexec

-- One grouped query returns the same counts.
SELECT 'Grouped ' || a.id || ': ' || count(s.id)
FROM fetch_account a LEFT JOIN fetch_session s ON s.account_id = a.id
GROUP BY a.id ORDER BY a.id;
ROLLBACK;
