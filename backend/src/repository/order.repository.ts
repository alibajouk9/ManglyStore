import { DbConn } from "./transaction";
import {
    OrderDashboardStats,
    RecentOrder
} from "../mappers/dashboard.mapper";

import {
    OrderMapper,
    OrderResponse,
    OrderRow
} from "../mappers/order.mapper";

import { IdentifiableOrder } from "../models/order.model";

import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { DbException } from "../util/exceptions/DbException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";

import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";


const tableName = "orders";


const INSERT_ORDER = `
    INSERT INTO ${tableName}
        (
            id,
            business_id,
            customer_id,
            status,
            total_price,
            created_by
        )
    VALUES
        ($1, $2, $3, $4, $5, $6)
        
    RETURNING *
`;


const SELECT_ORDER_BY_ID = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


const SELECT_ALL_ORDERS = `
    SELECT *
    FROM ${tableName}
    WHERE business_id = $1
`;


const UPDATE_ORDER_BY_ID = `
    UPDATE ${tableName}
    SET
        customer_id = $1,
        status = $2,
        total_price = $3
    WHERE id = $4
      AND business_id = $5
`;


const DELETE_ORDER_BY_ID = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


const GET_BUSINESS_ORDER_STATS = `
    SELECT
        COUNT(*) AS total_orders,

        COALESCE(
            SUM(total_price),
            0
        ) AS total_sales,

        COUNT(*) FILTER (
            WHERE status = 'pending'
        ) AS pending_orders,

        COUNT(*) FILTER (
            WHERE status = 'completed'
        ) AS completed_orders,

        COUNT(*) FILTER (
            WHERE status = 'cancelled'
        ) AS cancelled_orders

    FROM ${tableName}

    WHERE business_id = $1
`;


const GET_USER_ORDER_STATS = `
    SELECT
        COUNT(*) AS total_orders,

        COALESCE(
            SUM(total_price),
            0
        ) AS total_sales,

        COUNT(*) FILTER (
            WHERE status = 'pending'
        ) AS pending_orders,

        COUNT(*) FILTER (
            WHERE status = 'completed'
        ) AS completed_orders,

        COUNT(*) FILTER (
            WHERE status = 'cancelled'
        ) AS cancelled_orders

    FROM ${tableName}

    WHERE business_id = $1
      AND created_by = $2
`;


const GET_RECENT_BUSINESS_ORDERS = `
    SELECT
        id,
        customer_id AS "customerId",
        created_by AS "createdBy",
        total_price AS "totalPrice",
        order_number As "orderNumber",
        status,
        created_at AS "createdAt"

    FROM ${tableName}

    WHERE business_id = $1

    ORDER BY created_at DESC

    LIMIT $2
`;


const GET_RECENT_USER_ORDERS = `
    SELECT
        id,
        customer_id AS "customerId",
        created_by AS "createdBy",
        total_price AS "totalPrice",
        order_number As "orderNumber",
        status,
        created_at AS "createdAt"

    FROM ${tableName}

    WHERE business_id = $1
      AND created_by = $2

    ORDER BY created_at DESC

    LIMIT $3
`;









const DETAILS_FIELDS = `
    o.id,
    o.order_number AS "orderNumber",
    o.business_id AS "businessId",
    o.total_price AS "totalPrice",
    o.status,
    json_build_object('id', c.id, 'name', c.name) AS customer,
    json_build_object('id', u.id, 'name', u.name) AS "createdBy",
    COALESCE(
        json_agg(
            json_build_object(
                'productId', oi.product_id,
                'productName', p.name,
                'quantity', oi.quantity,
                'unitPrice', oi.price
            )
        ) FILTER (WHERE oi.id IS NOT NULL),
        '[]'
    ) AS items
`;

const DETAILS_JOINS = `
    LEFT JOIN customers c ON c.id = o.customer_id
    JOIN users u ON u.id = o.created_by
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
`;

const GROUP_BY = `
    GROUP BY o.id, o.order_number, o.business_id, o.total_price,
             o.status, o.created_at, c.id, u.id
`;

const SEARCH_FILTER = `
    ($2::text IS NULL
        OR c.name ILIKE $2
        OR o.status ILIKE $2
        OR o.order_number::text ILIKE $2)
`;

const SELECT_ORDERS_PAGE = `
    WITH page AS (
        SELECT o.*
        FROM ${tableName} o
        LEFT JOIN customers c ON c.id = o.customer_id
        WHERE o.business_id = $1 AND ${SEARCH_FILTER}
        ORDER BY o.created_at DESC, o.id
        LIMIT $3 OFFSET $4
    )
    SELECT ${DETAILS_FIELDS}
    FROM page o
    ${DETAILS_JOINS}
    ${GROUP_BY}
    ORDER BY o.created_at DESC, o.id
`;

const COUNT_ORDERS = `
    SELECT COUNT(*) AS total
    FROM ${tableName} o
    LEFT JOIN customers c ON c.id = o.customer_id
    WHERE o.business_id = $1 AND ${SEARCH_FILTER}
`;

const SELECT_ORDER_DETAILS_BY_ID = `
    SELECT ${DETAILS_FIELDS}
    FROM ${tableName} o
    ${DETAILS_JOINS}
    WHERE o.id = $1 AND o.business_id = $2
    ${GROUP_BY}
`;







export class OrderRepository
    implements IRepository<IdentifiableOrder> {


    async create(
        order: IdentifiableOrder,
        client?: DbConn
    ): Promise<IdentifiableOrder> {

        try {

            const conn = client ?? ConnectionManager.getConnection();


            await conn.query(
                INSERT_ORDER,
                [
                    order.getId(),
                    order.getBusinessId(),
                    order.getCustomerId(),
                    order.getStatus(),
                    order.getTotalPrice(),
                    order.getCreatedBy()
                ]
            );

            logger.info("Order is created");

            return order;

        } catch (error) {

            logger.error(
                "Failed to create Order",
                error as Error
            );

            throw new DbException(
                "Failed to create order"
            );
        }
    }



    async read(
        id: string,
        businessId: string,
        client?: DbConn
    ): Promise<IdentifiableOrder> {

        try {

            const conn = client ?? ConnectionManager.getConnection();



            const result = await conn.query<OrderRow>(
                SELECT_ORDER_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Order with id '${id}' was not found.`
                );
            }

            const row = result.rows[0];

            logger.info(
                "Order got: %o",
                row
            );

            return new OrderMapper().map(row);

        } catch (error) {

            logger.error(
                "Failed to read Order with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to read order"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<IdentifiableOrder[]> {

        try {

            const pool = ConnectionManager.getConnection();



            const result = await pool.query<OrderRow>(
                SELECT_ALL_ORDERS,
                [businessId]
            );

            logger.info(
                "All Orders: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new OrderMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to get all Orders",
                error as Error
            );

            throw new DbException(
                "Failed to read all orders"
            );
        }
    }



    async update(
        order: IdentifiableOrder,
        client?: DbConn
    ): Promise<void> {

        try {

            const conn = client ?? ConnectionManager.getConnection();


            const result = await conn.query(
                UPDATE_ORDER_BY_ID,
                [
                    order.getCustomerId(),
                    order.getStatus(),
                    order.getTotalPrice(),
                    order.getId(),
                    order.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Order with id '${order.getId()}' was not found.`
                );
            }

            logger.info(
                "Order updated: %o",
                result
            );

        } catch (error) {

            logger.error(
                "Failed to update Order with id = " +
                order.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update order"
            );
        }
    }



    async delete(
        id: string,
        businessId: string,
        client?: DbConn
    ): Promise<void> {

        try {

            const conn = client ?? ConnectionManager.getConnection();



            const result = await conn.query(
                DELETE_ORDER_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Order with id '${id}' was not found.`
                );
            }

            logger.info(
                "Order with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {

            logger.error(
                "Failed to delete Order with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to delete order"
            );
        }
    }


    async getBusinessDashboardStats(
        businessId: string
    ): Promise<OrderDashboardStats> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                total_orders: string;
                total_sales: string;
                pending_orders: string;
                completed_orders: string;
                cancelled_orders: string;
            }>(
                GET_BUSINESS_ORDER_STATS,
                [businessId]
            );

            if (result.rows.length === 0) {
                throw new DbException(
                    "Failed to get business order dashboard statistics"
                );
            }

            const row = result.rows[0];

            return {
                totalOrders: Number(row.total_orders),
                totalSales: Number(row.total_sales),
                pendingOrders: Number(row.pending_orders),
                completedOrders: Number(row.completed_orders),
                cancelledOrders: Number(row.cancelled_orders)
            };

        } catch (error) {

            logger.error(
                "Failed to get business order dashboard statistics",
                error as Error
            );

            throw new DbException(
                "Failed to get business order dashboard statistics"
            );
        }
    }


    async getUserDashboardStats(
        userId: string,
        businessId: string
    ): Promise<OrderDashboardStats> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<{
                total_orders: string;
                total_sales: string;
                pending_orders: string;
                completed_orders: string;
                cancelled_orders: string;
            }>(
                GET_USER_ORDER_STATS,
                [
                    businessId,
                    userId
                ]
            );

            if (result.rows.length === 0) {
                throw new DbException(
                    "Failed to get user order dashboard statistics"
                );
            }

            const row = result.rows[0];

            return {
                totalOrders: Number(row.total_orders),
                totalSales: Number(row.total_sales),
                pendingOrders: Number(row.pending_orders),
                completedOrders: Number(row.completed_orders),
                cancelledOrders: Number(row.cancelled_orders)
            };

        } catch (error) {

            logger.error(
                `Failed to get dashboard statistics for user ${userId}`,
                error as Error
            );

            throw new DbException(
                "Failed to get user order dashboard statistics"
            );
        }
    }


    async getRecentBusinessOrders(
        businessId: string,
        limit: number
    ): Promise<RecentOrder[]> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<RecentOrder>(
                GET_RECENT_BUSINESS_ORDERS,
                [
                    businessId,
                    limit
                ]
            );

            return result.rows.map(
                (row) => ({
                    id: row.id,
                    customerId: row.customerId,
                    createdBy: row.createdBy,
                    totalPrice: Number(row.totalPrice),
                    orderNumber: Number(row.orderNumber),
                    status: row.status,
                    createdAt: row.createdAt
                })
            );

        } catch (error) {

            logger.error(
                "Failed to get recent business orders",
                error as Error
            );

            throw new DbException(
                "Failed to get recent business orders"
            );
        }
    }


    async getRecentUserOrders(
        userId: string,
        businessId: string,
        limit: number
    ): Promise<RecentOrder[]> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<RecentOrder>(
                GET_RECENT_USER_ORDERS,
                [
                    businessId,
                    userId,
                    limit
                ]
            );

            return result.rows.map(
                (row) => ({
                    id: row.id,
                    customerId: row.customerId,
                    createdBy: row.createdBy,
                    totalPrice: Number(row.totalPrice),
                    orderNumber: Number(row.orderNumber),
                    status: row.status,
                    createdAt: row.createdAt
                })
            );

        } catch (error) {

            logger.error(
                "Failed to get recent user orders",
                error as Error
            );

            throw new DbException(
                "Failed to get recent user orders"
            );
        }
    }


    async readPageWithDetails(
        businessId: string, limit: number, offset: number, search?: string, client?: DbConn
    ): Promise<{ rows: OrderResponse[]; total: number }> {
        try {
            const conn = client ?? ConnectionManager.getConnection();
            const like = search ? `%${search}%` : null;

            const [data, count] = await Promise.all([
                conn.query(SELECT_ORDERS_PAGE, [businessId, like, limit, offset]),
                conn.query(COUNT_ORDERS, [businessId, like]),
            ]);

            return {
                rows: data.rows.map(this.toResponse),
                total: Number(count.rows[0].total),
            };
        } catch (error) {
            logger.error("Failed to read orders page", error as Error);
            throw new DbException("Failed to read orders");
        }
    }

    async readDetailsById(id: string, businessId: string, client?: DbConn): Promise<OrderResponse> {
        try {
            const conn = client ?? ConnectionManager.getConnection();
            const result = await conn.query(SELECT_ORDER_DETAILS_BY_ID, [id, businessId]);
            if (result.rows.length === 0) {
                throw new ItemNotFoundException(`Order with id '${id}' was not found.`);
            }
            return this.toResponse(result.rows[0]);
        } catch (error) {
            logger.error("Failed to read order details with id = " + id, error as Error);
            throw new DbException("Failed to read order");
        }
    }

    private toResponse(row: any): OrderResponse {
        return {
            ...row,
            orderNumber: Number(row.orderNumber),
            totalPrice: Number(row.totalPrice),
            items: row.items.map((i: any) => ({ ...i, unitPrice: Number(i.unitPrice) })),
        };
    }





}