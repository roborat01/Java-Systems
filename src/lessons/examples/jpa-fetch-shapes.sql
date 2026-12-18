BEGIN;
CREATE TEMP TABLE shape_account (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE shape_session (id integer PRIMARY KEY, account_id integer REFERENCES shape_account(id));
INSERT INTO shape_account VALUES (1, 'Maya'), (2, 'Pat');
INSERT INTO shape_session VALUES (10, 1), (11, 1);

SELECT 'Detail rows: ' || count(*)
FROM shape_account a LEFT JOIN shape_session s ON s.account_id = a.id;

SELECT 'Summary for ' || a.name || ': ' || count(s.id)
FROM shape_account a LEFT JOIN shape_session s ON s.account_id = a.id
GROUP BY a.id, a.name ORDER BY a.id;
ROLLBACK;
