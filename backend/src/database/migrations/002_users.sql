CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password TEXT NOT NULL,
    business_id UUID NOT NULL,
    role VARCHAR(50) NOT NULL,

    CONSTRAINT fk_users_business
        FOREIGN KEY (business_id)
        REFERENCES business(id)
);