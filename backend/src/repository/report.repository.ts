import { ConnectionManager } from "./ConnectionManager";
import { DbException } from "../util/exceptions/DbException";
import logger from "../util/logger";
import {
    RevenuePoint,
    StatusCount,
    TopProduct
} from "../mappers/report.mapper";

// $2 = number of days in the range. Includes today, so 7 days = today + 6 before.
const RANGE_START = `date_trunc('day', NOW()) - ($2::int - 1) * INTERVAL '1 day'`;

const GET_ORDER_TOTALS = `
    SELECT
        COUNT(*) AS total_orders,

        COUNT(*) FILTER (
            WHERE status <> 'cancelled'
        ) AS revenue_orders,

        COALESCE(
            SUM(total_price) FILTER (
                WHERE status <> 'cancelled'
            ),
            0
        ) AS total_revenue

    FROM orders

    WHERE business_id = $1
      AND created_at >= ${RANGE_START}
`;

const GET_NEW_CUSTOMERS = `
    SELECT COUNT(*) AS new_customers

    FROM customers

    WHERE business_id = $1
      AND created_at >= ${RANGE_START}
`;

const GET_REVENUE_BY_DAY = `
    WITH days AS (
        SELECT generate_series(
            ${RANGE_START},
            date_trunc('day', NOW()),
            INTERVAL '1 day'
        ) AS day
    )
    SELECT
        to_char(d.day, 'YYYY-MM-DD') AS date,

        COALESCE(
            SUM(o.total_price),
            0
        ) AS revenue

    FROM days d

    LEFT JOIN orders o
        ON o.created_at >= d.day
       AND o.created_at <  d.day + INTERVAL '1 day'
       AND o.business_id = $1
       AND o.status <> 'cancelled'

    GROUP BY d.day

    ORDER BY d.day
`;

const GET_ORDERS_BY_STATUS = `
    SELECT
        status,
        COUNT(*) AS count

    FROM orders

    WHERE business_id = $1
      AND created_at >= ${RANGE_START}

    GROUP BY status
`;

const GET_TOP_PRODUCTS = `
    SELECT
        p.id AS product_id,
        p.name,
        SUM(oi.quantity) AS units_sold,
        SUM(oi.quantity * oi.price) AS revenue

    FROM order_items oi

    JOIN orders o
        ON o.id = oi.order_id

    JOIN products p
        ON p.id = oi.product_id

    WHERE o.business_id = $1
      AND o.status <> 'cancelled'
      AND o.created_at >= ${RANGE_START}

    GROUP BY p.id, p.name

    ORDER BY revenue DESC

    LIMIT $3
`;

export interface OrderTotals {
    totalOrders: number;
    revenueOrders: number;
    totalRevenue: number;
}

export class ReportRepository {

    async getOrderTotals(
        businessId: string,
        days: number
    ): Promise<OrderTotals> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                total_orders: string;
                revenue_orders: string;
                total_revenue: string;
            }>(
                GET_ORDER_TOTALS,
                [businessId, days]
            );

            const row = result.rows[0];

            return {
                totalOrders: Number(row.total_orders),
                revenueOrders: Number(row.revenue_orders),
                totalRevenue: Number(row.total_revenue)
            };

        } catch (error) {

            logger.error(
                "Failed to get report order totals",
                error as Error
            );

            throw new DbException(
                "Failed to get report order totals"
            );
        }
    }

    async getNewCustomersCount(
        businessId: string,
        days: number
    ): Promise<number> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                new_customers: string;
            }>(
                GET_NEW_CUSTOMERS,
                [businessId, days]
            );

            return Number(result.rows[0].new_customers);

        } catch (error) {

            logger.error(
                "Failed to get new customers count",
                error as Error
            );

            throw new DbException(
                "Failed to get new customers count"
            );
        }
    }

    async getRevenueByDay(
        businessId: string,
        days: number
    ): Promise<RevenuePoint[]> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                date: string;
                revenue: string;
            }>(
                GET_REVENUE_BY_DAY,
                [businessId, days]
            );

            return result.rows.map(
                (row) => ({
                    date: row.date,
                    revenue: Number(row.revenue)
                })
            );

        } catch (error) {

            logger.error(
                "Failed to get revenue by day",
                error as Error
            );

            throw new DbException(
                "Failed to get revenue by day"
            );
        }
    }

    async getOrdersByStatus(
        businessId: string,
        days: number
    ): Promise<StatusCount[]> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                status: string;
                count: string;
            }>(
                GET_ORDERS_BY_STATUS,
                [businessId, days]
            );

            return result.rows.map(
                (row) => ({
                    status: row.status,
                    count: Number(row.count)
                })
            );

        } catch (error) {

            logger.error(
                "Failed to get orders by status",
                error as Error
            );

            throw new DbException(
                "Failed to get orders by status"
            );
        }
    }

    async getTopProducts(
        businessId: string,
        days: number,
        limit: number
    ): Promise<TopProduct[]> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                product_id: string;
                name: string;
                units_sold: string;
                revenue: string;
            }>(
                GET_TOP_PRODUCTS,
                [businessId, days, limit]
            );

            return result.rows.map(
                (row) => ({
                    productId: row.product_id,
                    name: row.name,
                    unitsSold: Number(row.units_sold),
                    revenue: Number(row.revenue)
                })
            );

        } catch (error) {

            logger.error(
                "Failed to get top products",
                error as Error
            );

            throw new DbException(
                "Failed to get top products"
            );
        }
    }
}