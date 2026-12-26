import {
    OrderItemsMapper,
    OrderItemsRow
} from "../mappers/orderItems.mapper";

import { IdentifiableOrderItems } from "../models/orderItems.model";

import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { DbException } from "../util/exceptions/DbException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";

import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";
import { DbConn } from "./transaction";


const tableName = "order_items";


const INSERT_ORDER_ITEM = `
    INSERT INTO ${tableName}
        (
            id,
            order_id,
            product_id,
            quantity,
            price,
            business_id
        )
    VALUES
        ($1, $2, $3, $4, $5, $6)
`;


const SELECT_BY_ID = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


const SELECT_BY_ORDER_ID = `
    SELECT *
    FROM ${tableName}
    WHERE order_id = $1
      AND business_id = $2
`;


const SELECT_ALL = `
    SELECT *
    FROM ${tableName}
    WHERE business_id = $1
`;


const UPDATE_BY_ID = `
    UPDATE ${tableName}
    SET
        product_id = $1,
        quantity = $2,
        price = $3
    WHERE id = $4
      AND business_id = $5
`;


const DELETE_BY_ORDER_ID = `
    DELETE FROM ${tableName}
    WHERE order_id = $1
      AND business_id = $2
`;


const DELETE_BY_ID = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


export class OrderItemsRepository
    implements IRepository<IdentifiableOrderItems> {


    async create(
        orderItem: IdentifiableOrderItems,
        client?: DbConn
    ): Promise<IdentifiableOrderItems> {

        try {

            const conn= client?? ConnectionManager.getConnection();


            await conn.query(
                INSERT_ORDER_ITEM,
                [
                    orderItem.getId(),
                    orderItem.getOrderId(),
                    orderItem.getProductId(),
                    orderItem.getQuantity(),
                    orderItem.getPrice(),
                    orderItem.getBusinessId()
                ]
            );

            logger.info("Order item is created");

            return orderItem;

        } catch (error) {

            logger.error(
                "Failed to create Order item",
                error as Error
            );

            throw new DbException(
                "Failed to create order item"
            );
        }
    }


    async read(
        id: string,
        businessId: string
    ): Promise<IdentifiableOrderItems> {

        try {

            const pool = ConnectionManager.getConnection();



            const result = await pool.query<OrderItemsRow>(
                SELECT_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Order item with id '${id}' was not found.`
                );
            }

            const row = result.rows[0];

            logger.info(
                "Order item got: %o",
                row
            );

            return new OrderItemsMapper().map(row);

        } catch (error) {

            logger.error(
                "Failed to read Order item with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to read order item"
            );
        }
    }



    async readByOrderId(
        orderId: string,
        businessId: string,
        client?: DbConn
    ): Promise<IdentifiableOrderItems[]> {

        try {

            const conn = client?? ConnectionManager.getConnection();


            const result = await conn.query<OrderItemsRow>(
                SELECT_BY_ORDER_ID,
                [
                    orderId,
                    businessId
                ]
            );

            if (result.rows.length === 0) {

                logger.info(
                    `No order items found for order id ${orderId}`
                );

                return [];
            }

            logger.info(
                "Order items by orderId: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new OrderItemsMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to read Order items by order id",
                error as Error
            );

            throw new DbException(
                "Failed to read order items by order id"
            );
        }
    }



    async deleteByOrderId(
        orderId: string,
        businessId: string,
        client?: DbConn
    ): Promise<void> {

        try {

            const conn = client?? ConnectionManager.getConnection();



            await conn.query(
                DELETE_BY_ORDER_ID,
                [
                    orderId,
                    businessId
                ]
            );

            logger.info(
                "Order items deleted for orderId = %s, businessId = %s",
                orderId,
                businessId
            );

        } catch (error) {

            logger.error(
                "Failed to delete Order items for order id = " +
                orderId,
                error as Error
            );

            throw new DbException(
                "Failed to delete order items for order id"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<IdentifiableOrderItems[]> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<OrderItemsRow>(
                SELECT_ALL,
                [businessId]
            );

            logger.info(
                "All Order items: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new OrderItemsMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to get all Order items",
                error as Error
            );

            throw new DbException(
                "Failed to read all order items"
            );
        }
    }


    async update(
        orderItem: IdentifiableOrderItems
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query(
                UPDATE_BY_ID,
                [
                    orderItem.getProductId(),
                    orderItem.getQuantity(),
                    orderItem.getPrice(),
                    orderItem.getId(),
                    orderItem.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Order item with id '${orderItem.getId()}' was not found.`
                );
            }

            logger.info(
                "Order item updated: %o",
                result
            );

        } catch (error) {

            logger.error(
                "Failed to update Order item with id = " +
                orderItem.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update order item"
            );
        }
    }


    async delete(
        id: string,
        businessId: string
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query(
                DELETE_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Order item with id '${id}' was not found.`
                );
            }

            logger.info(
                "Order item with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {

            logger.error(
                "Failed to delete Order item with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to delete order item"
            );
        }
    }
}