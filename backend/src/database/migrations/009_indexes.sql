CREATE INDEX IF NOT EXISTS idx_users_business_id
ON users(business_id);

CREATE INDEX IF NOT EXISTS idx_customers_business_id
ON customers(business_id);

CREATE INDEX IF NOT EXISTS idx_categories_business_id
ON categories(business_id);

CREATE INDEX IF NOT EXISTS idx_products_business_id
ON products(business_id);

CREATE INDEX IF NOT EXISTS idx_inventory_business_id
ON inventories(business_id);

CREATE INDEX IF NOT EXISTS idx_orders_business_id
ON orders(business_id);

CREATE INDEX IF NOT EXISTS idx_orders_business_created_at
ON orders(business_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_order_items_business_id
ON order_items(business_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
ON order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_products_business_name ON products (business_id, name);

CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_customers_business_created ON customers (business_id, created_at DESC);