CREATE TABLE IF NOT EXISTS inventories (
    id UUID PRIMARY KEY,
    product_id UUID NOT NULL,
    quantity INTEGER NOT NULL,
    business_id UUID NOT NULL,

    CONSTRAINT fk_inventory_product
        FOREIGN KEY (product_id)
        REFERENCES products(id),

    CONSTRAINT fk_inventory_business
        FOREIGN KEY (business_id)
        REFERENCES business(id),

    CONSTRAINT inventory_quantity_non_negative
        CHECK (quantity >= 0),

    CONSTRAINT unique_inventory_product_business
        UNIQUE (product_id, business_id)
);