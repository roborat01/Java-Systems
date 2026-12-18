BEGIN;

CREATE TEMP TABLE demo_account (id integer PRIMARY KEY);
CREATE TEMP TABLE demo_profile (
    account_id integer PRIMARY KEY REFERENCES demo_account(id),
    display_name text NOT NULL
);
CREATE TEMP TABLE demo_session (
    id integer PRIMARY KEY,
    account_id integer NOT NULL REFERENCES demo_account(id)
);

CREATE TEMP TABLE demo_product (sku text PRIMARY KEY);
CREATE TEMP TABLE demo_tag (label text PRIMARY KEY);
CREATE TEMP TABLE demo_product_tag (
    sku text REFERENCES demo_product(sku),
    label text REFERENCES demo_tag(label),
    PRIMARY KEY (sku, label)
);

INSERT INTO demo_account VALUES (1), (2);
INSERT INTO demo_profile VALUES (1, 'Maya');
INSERT INTO demo_session VALUES (10, 1), (11, 1);
INSERT INTO demo_product VALUES ('LAMP'), ('HUB');
INSERT INTO demo_tag VALUES ('office'), ('lighting');
INSERT INTO demo_product_tag VALUES ('LAMP', 'office'), ('LAMP', 'lighting'), ('HUB', 'office');

SELECT 'Account ' || a.id || ': ' || count(s.id) || ' sessions'
FROM demo_account a LEFT JOIN demo_session s ON s.account_id = a.id
GROUP BY a.id ORDER BY a.id;

SELECT 'Accounts with a profile: ' || count(*) FROM demo_profile;

SELECT sku || ': ' || string_agg(label, ', ' ORDER BY label)
FROM demo_product_tag GROUP BY sku ORDER BY sku;

ROLLBACK;
