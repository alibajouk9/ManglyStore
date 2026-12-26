CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY,
    order_number BIGINT NOT NULL,
    business_id UUID NOT NULL,
    customer_id UUID,
    status VARCHAR(50) NOT NULL,
    total_price NUMERIC(10, 2) NOT NULL,
    created_by UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT unique_order_number_per_business
        UNIQUE (business_id, order_number),

    CONSTRAINT fk_orders_business
        FOREIGN KEY (business_id)
        REFERENCES business(id),

    CONSTRAINT fk_orders_customer
        FOREIGN KEY (customer_id)
        REFERENCES customers(id),

    CONSTRAINT fk_orders_created_by
        FOREIGN KEY (created_by)
        REFERENCES users(id),

    CONSTRAINT orders_total_price_non_negative
        CHECK (total_price >= 0)
);