BEGIN;
CREATE TEMP TABLE cascade_account (id integer PRIMARY KEY);
CREATE TEMP TABLE cascade_session (
    id integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES cascade_account(id) ON DELETE CASCADE
);
INSERT INTO cascade_account VALUES (1), (2);
INSERT INTO cascade_session VALUES (10, 1), (11, 1), (20, 2);

SELECT 'Sessions before account deletion: ' || count(*) FROM cascade_session;
DELETE FROM cascade_account WHERE id = 1;
SELECT 'Remaining session IDs: ' || string_agg(id::text, ', ' ORDER BY id) FROM cascade_session;
ROLLBACK;
