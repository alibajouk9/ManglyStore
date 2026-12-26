import { CustomerMapper, CustomerRow } from "../mappers/customer.mapper";
import { CustomerWithStats, IdentifiableCustomer } from "../models/customer.model";
import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { DbException } from "../util/exceptions/DbException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";
import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { DbConn } from "./transaction";

const tableName = "customers";

const INSERT_CUSTOMER = `
    INSERT INTO ${tableName}
        (id, name, phone, address, business_id)
    VALUES
        ($1, $2, $3, $4, $5)
`;

const READ_CUSTOMER = `
    SELECT
        c.id,
        c.name,
        c.phone,
        c.address,
        c.business_id,
        COUNT(o.id)::int AS orders,
        COALESCE(SUM(o.total_price), 0)::numeric AS spent
    FROM customers c
    LEFT JOIN orders o
        ON o.customer_id = c.id
    WHERE c.id = $1
      AND c.business_id = $2
    GROUP BY
        c.id,
        c.name,
        c.phone,
        c.address,
        c.business_id
`;

const READ_ALL_CUSTOMERS = `
    SELECT
        c.id,
        c.name,
        c.phone,
        c.address,
        c.business_id,
        COUNT(o.id)::int AS orders,
        COALESCE(SUM(o.total_price), 0)::numeric AS spent
    FROM customers c
    LEFT JOIN orders o
        ON o.customer_id = c.id
    WHERE c.business_id = $1
    GROUP BY
        c.id,
        c.name,
        c.phone,
        c.address,
        c.business_id
`;

const UPDATE_CUSTOMER = `
    UPDATE ${tableName}
    SET
        name = $1,
        phone = $2,
        address = $3
    WHERE id = $4
      AND business_id = $5
`;

const DELETE_CUSTOMER = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;

const SELECT_BY_NAME = `
    SELECT *
    FROM ${tableName}
    WHERE name = $1
      AND business_id = $2
`;

const COUNT_CUSTOMERS_BY_BUSINESS = `
    SELECT COUNT(*)::int AS total_customers
    FROM ${tableName}
    WHERE business_id = $1
`;


const CUSTOMER_SEARCH = `
    ($2::text IS NULL
        OR c.name ILIKE $2
        OR c.phone ILIKE $2
        OR c.address ILIKE $2)
`;

// Pick the 20 customers first, then aggregate orders only for those 20
const SELECT_CUSTOMERS_PAGE = `
    WITH page AS (
        SELECT c.*
        FROM ${tableName} c
        WHERE c.business_id = $1 AND ${CUSTOMER_SEARCH}
        ORDER BY c.created_at DESC, c.id
        LIMIT $3 OFFSET $4
    )
    SELECT
        p.id, p.name, p.phone, p.address, p.business_id,
        COUNT(o.id)::int AS orders,
        COALESCE(SUM(o.total_price), 0)::numeric AS spent
    FROM page p
    LEFT JOIN orders o ON o.customer_id = p.id
    GROUP BY p.id, p.name, p.phone, p.address, p.business_id, p.created_at
    ORDER BY p.created_at DESC, p.id
`;

const COUNT_CUSTOMERS_PAGE = `
    SELECT COUNT(*) AS total
    FROM ${tableName} c
    WHERE c.business_id = $1 AND ${CUSTOMER_SEARCH}
`;

const CUSTOMER_STATS = `
    SELECT
        (SELECT COUNT(*) FROM ${tableName} WHERE business_id = $1) AS total_customers,
        COUNT(*) AS total_orders,
        COALESCE(SUM(total_price), 0) AS total_spent
    FROM orders
    WHERE business_id = $1 AND customer_id IS NOT NULL
`;

export class CustomerRepository {

    async create(customer: IdentifiableCustomer): Promise<CustomerWithStats> {
        try {
            const pool = ConnectionManager.getConnection();

            await pool.query(INSERT_CUSTOMER, [
                customer.getId(),
                customer.getName(),
                customer.getPhone(),
                customer.getAddress(),
                customer.getBusinessId()
            ]);

            logger.info("Customer is created");

            return new CustomerWithStats(
                customer.getId(),
                customer.getName(),
                customer.getPhone(),
                customer.getAddress(),
                customer.getBusinessId(),
                0,
                0
            );

        } catch (error) {
            logger.error("Failed to create Customer", error as Error);
            throw new DbException("Failed to create customer");
        }
    }

    async read(
        id: string,
        businessId: string,
        client?: DbConn
    ): Promise<CustomerWithStats> {

        try {
            const conn = client ?? ConnectionManager.getConnection();

            const result = await conn.query<CustomerRow>(
                READ_CUSTOMER,
                [id, businessId]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Customer with id = ${id} not found`
                );
            }

            const row = result.rows[0];

            logger.info("Customer got: %o", row);

            return new CustomerMapper().map(row);

        } catch (error) {
            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                "Failed to read Customer with id = " + id,
                error as Error
            );

            throw new DbException("Failed to read customer");
        }
    }

    async readAll(
        businessId: string
    ): Promise<CustomerWithStats[]> {

        try {
            const pool = ConnectionManager.getConnection();

            const result = await pool.query<CustomerRow>(
                READ_ALL_CUSTOMERS,
                [businessId]
            );

            logger.info("All Customers: %o", result.rows);

            return result.rows.map(
                (row) => new CustomerMapper().map(row)
            );

        } catch (error) {
            logger.error(
                "Failed to get all Customers",
                error as Error
            );

            throw new DbException("Failed to read all customers");
        }
    }

    async update(
        customer: IdentifiableCustomer
    ): Promise<void> {

        try {
            const pool = ConnectionManager.getConnection();

            const result = await pool.query(
                UPDATE_CUSTOMER,
                [
                    customer.getName(),
                    customer.getPhone(),
                    customer.getAddress(),
                    customer.getId(),
                    customer.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Customer with id '${customer.getId()}' was not found.`
                );
            }

            logger.info("Customer updated");

        } catch (error) {
            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                "Failed to update Customer with id = " + customer.getId(),
                error as Error
            );

            throw new DbException("Failed to update customer");
        }
    }

    async delete(
        id: string,
        businessId: string
    ): Promise<void> {

        try {
            const pool = ConnectionManager.getConnection();

            const result = await pool.query(
                DELETE_CUSTOMER,
                [id, businessId]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Customer with id '${id}' was not found.`
                );
            }

            logger.info(
                "Customer with id = " + id + " is deleted successfully"
            );

        } catch (error) {
            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                "Failed to delete Customer with id = " + id,
                error as Error
            );

            throw new DbException("Failed to delete customer");
        }
    }

    async findCustomerByName(
        name: string,
        businessId: string
    ): Promise<IdentifiableCustomer> {

        try {
            const pool = ConnectionManager.getConnection();

            const result = await pool.query(
                SELECT_BY_NAME,
                [name, businessId]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Customer with name = ${name} not found`
                );
            }

            const row = result.rows[0];

            return new IdentifiableCustomer(
                row.id,
                row.name,
                row.phone,
                row.address,
                row.business_id
            );

        } catch (error) {
            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                "Failed to find Customer by name = " + name,
                error as Error
            );

            throw new DbException("Failed to find customer");
        }
    }

    async countByBusinessId(
        businessId: string
    ): Promise<number> {

        try {
            const pool = ConnectionManager.getConnection();

            const result = await pool.query(
                COUNT_CUSTOMERS_BY_BUSINESS,
                [businessId]
            );

            if (result.rows.length === 0) {
                throw new DbException("Failed to count customers");
            }

            return Number(result.rows[0].total_customers);

        } catch (error) {
            logger.error(
                "Failed to count customers",
                error as Error
            );

            throw new DbException("Failed to count customers");
        }
    }


    async readPage(
        businessId: string, limit: number, offset: number, search?: string
    ): Promise<{ rows: CustomerWithStats[]; total: number }> {
        try {
            const pool = ConnectionManager.getConnection();
            const like = search ? `%${search}%` : null;

            const [data, count] = await Promise.all([
                pool.query<CustomerRow>(SELECT_CUSTOMERS_PAGE, [businessId, like, limit, offset]),
                pool.query(COUNT_CUSTOMERS_PAGE, [businessId, like]),
            ]);

            return {
                rows: data.rows.map((row) => new CustomerMapper().map(row)),
                total: Number(count.rows[0].total),
            };
        } catch (error) {
            logger.error("Failed to read customers page", error as Error);
            throw new DbException("Failed to read customers");
        }
    }

    async getStats(businessId: string) {
        try {
            const pool = ConnectionManager.getConnection();
            const result = await pool.query(CUSTOMER_STATS, [businessId]);
            const row = result.rows[0];
            return {
                totalCustomers: Number(row.total_customers),
                totalOrders: Number(row.total_orders),
                totalSpent: Number(row.total_spent),
            };
        } catch (error) {
            logger.error("Failed to get customer stats", error as Error);
            throw new DbException("Failed to get customer stats");
        }
    }
}