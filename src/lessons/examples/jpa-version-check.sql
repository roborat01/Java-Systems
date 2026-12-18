BEGIN;
CREATE TEMP TABLE versioned_product (
    sku text PRIMARY KEY,
    quantity integer NOT NULL,
    version integer NOT NULL
);
INSERT INTO versioned_product VALUES ('LAMP', 4, 0);

-- Two editors read version 0. The first saves and advances the version.
WITH saved AS (
    UPDATE versioned_product SET quantity = 7, version = version + 1
    WHERE sku = 'LAMP' AND version = 0 RETURNING sku
)
SELECT 'First update matched: ' || count(*) FROM saved;

WITH saved AS (
    UPDATE versioned_product SET quantity = 9, version = version + 1
    WHERE sku = 'LAMP' AND version = 0 RETURNING sku
)
SELECT 'Stale update matched: ' || count(*) FROM saved;

SELECT sku || ': quantity ' || quantity || ', version ' || version FROM versioned_product;
ROLLBACK;
