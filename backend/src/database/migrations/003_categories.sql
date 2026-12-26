CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    business_id UUID NOT NULL,

    CONSTRAINT fk_categories_business
        FOREIGN KEY (business_id)
        REFERENCES business(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS
idx_categories_business_name
ON categories(business_id, name);