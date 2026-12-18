BEGIN;
CREATE TEMP TABLE count_account (id integer PRIMARY KEY, name text NOT NULL);
CREATE TEMP TABLE count_session (
    id integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES count_account(id),
    active boolean NOT NULL
);
INSERT INTO count_account VALUES (1, 'Maya'), (2, 'Pat');
INSERT INTO count_session VALUES (10, 1, true), (11, 1, false);

SELECT a.name || ': ' || count(s.id) || ' active sessions'
FROM count_account a
LEFT JOIN count_session s ON s.account_id = a.id AND s.active
GROUP BY a.id, a.name
ORDER BY a.id;
ROLLBACK;
