BEGIN;
CREATE TEMP TABLE join_account (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE join_session (
    id integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES join_account(id)
);
INSERT INTO join_account VALUES (1, 'Maya'), (2, 'Pat');
INSERT INTO join_session VALUES (10, 1), (11, 1);

SELECT 'INNER: ' || a.name || ' / session ' || s.id
FROM join_account a
JOIN join_session s ON s.account_id = a.id
ORDER BY a.id, s.id;

SELECT 'LEFT: ' || a.name || ' / ' || coalesce('session ' || s.id, 'no session')
FROM join_account a
LEFT JOIN join_session s ON s.account_id = a.id
ORDER BY a.id, s.id;
ROLLBACK;
