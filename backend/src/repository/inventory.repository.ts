
import { IdentifiableInventory, InventoryWithStats } from "../models/inventory.model";
import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";
import { DbException } from "../util/exceptions/DbException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import {
    InventoryMapper,
    InventoryRow
} from "../mappers/inventory.mapper";
import { InventoryDashboardStats } from "../mappers/dashboard.mapper";
import { DbConn } from "./transaction";

const tableName = "inventories";


const INSERT_INVENTORY = `
    INSERT INTO ${tableName}
        (id, product_id, quantity, business_id)
    VALUES
        ($1, $2, $3, $4)
`;


const SELECT_BY_ID = `
    SELECT i.id, i.product_id, i.quantity, i.business_id, p.name As product_name
    FROM ${tableName} i
    LEFT JOIN products p
    ON p.id = i.product_id
    WHERE i.id = $1
      AND i.business_id = $2
`;


const SELECT_BY_PRODUCT_ID = `
    SELECT *
    FROM ${tableName}
    WHERE product_id = $1
      AND business_id = $2
`;


const SELECT_ALL = `
    SELECT i.id, i.product_id, i.quantity, i.business_id, p.name As product_name
    FROM ${tableName} i
    LEFT JOIN products p
    ON p.id = i.product_id
    WHERE i.business_id = $1
`;


const UPDATE_BY_ID = `
    UPDATE ${tableName}
    SET
        product_id = $1,
        quantity = $2
    WHERE id = $3
      AND business_id = $4
`;


const DECREASE_QUANTITY = `
    UPDATE ${tableName}
    SET quantity = quantity - $1
    WHERE product_id = $2
      AND business_id = $3
      AND quantity >= $1
`;


const INCREASE_QUANTITY = `
    UPDATE ${tableName}
    SET quantity = quantity + $1
    WHERE product_id = $2
      AND business_id = $3
`;


const DELETE_BY_ID = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


const GET_STOCK_SUMMARY = `
    SELECT
        COUNT(*) FILTER (WHERE quantity > 10) AS in_stock,
        COUNT(*) FILTER (
            WHERE quantity > 0
              AND quantity <= 10
        ) AS low_stock,
        COUNT(*) FILTER (WHERE quantity = 0) AS out_of_stock
    FROM ${tableName}
    WHERE business_id = $1
`;


const INVENTORY_SEARCH = `
    ($2::text IS NULL OR p.name ILIKE $2)
`;

const SELECT_INVENTORIES_PAGE = `
    SELECT i.id, i.product_id, i.quantity, i.business_id, p.name AS product_name
    FROM ${tableName} i
    LEFT JOIN products p ON p.id = i.product_id
    WHERE i.business_id = $1 AND ${INVENTORY_SEARCH}
    ORDER BY p.name, i.id
    LIMIT $3 OFFSET $4
`;

const COUNT_INVENTORIES_PAGE = `
    SELECT COUNT(*) AS total
    FROM ${tableName} i
    LEFT JOIN products p ON p.id = i.product_id
    WHERE i.business_id = $1 AND ${INVENTORY_SEARCH}
`;

export class InventoryRepository {


    async create(
        inventory: IdentifiableInventory
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();


            await pool.query(
                INSERT_INVENTORY,
                [
                    inventory.getId(),
                    inventory.getProductId(),
                    inventory.getQuantity(),
                    inventory.getBusinessId()
                ]
            );

            logger.info("Inventory is created");


        } catch (error) {

            logger.error(
                "Failed to create Inventory",
                error as Error
            );

            throw new DbException(
                "Failed to create inventory"
            );
        }
    }


    async read(
        id: string,
        businessId: string
    ): Promise<InventoryWithStats> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<InventoryRow>(
                SELECT_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    "Inventory with id = " +
                    id +
                    " Not found"
                );
            }

            const row = result.rows[0];

            logger.info(
                "Inventory got: %o",
                row
            );

            return new InventoryMapper().map(row);

        } catch (error) {

            logger.error(
                "Failed to read Inventory with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to read inventory"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<InventoryWithStats[]> {

        try {

            const pool = ConnectionManager.getConnection();



            const result = await pool.query<InventoryRow>(
                SELECT_ALL,
                [businessId]
            );

            logger.info(
                "All Inventories: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new InventoryMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to get all Inventories",
                error as Error
            );

            throw new DbException(
                "Failed to read all inventories"
            );
        }
    }


    async update(
        inventory: IdentifiableInventory
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();



            const result = await pool.query(
                UPDATE_BY_ID,
                [
                    inventory.getProductId(),
                    inventory.getQuantity(),
                    inventory.getId(),
                    inventory.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Inventory with id '${inventory.getId()}' was not found.`
                );
            }

            logger.info(
                "Inventory updated: %o",
                result
            );

        } catch (error) {

            logger.error(
                "Failed to update Inventory with id = " +
                inventory.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update inventory"
            );
        }
    }


    async decreaseQuantity(
        productId: string,
        quantity: number,
        businessId: string,
        client?: DbConn
    ): Promise<void> {

        if (!productId || !businessId) {
            throw new BadRequestException(
                "Product ID and business ID are required"
            );
        }

        if (quantity <= 0) {
            throw new BadRequestException(
                "Quantity must be greater than zero"
            );
        }

        try {

            const conn = client ?? ConnectionManager.getConnection();


            const existing = await conn.query<InventoryRow>(
                SELECT_BY_PRODUCT_ID,
                [
                    productId,
                    businessId
                ]
            );

            if (existing.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Inventory for product '${productId}' was not found.`
                );
            }

            if (existing.rows[0].quantity < quantity) {
                throw new BadRequestException(
                    `Insufficient inventory for product '${productId}'.`
                );
            }

            const result = await conn.query(
                DECREASE_QUANTITY,
                [
                    quantity,
                    productId,
                    businessId
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Inventory for product '${productId}' could not be updated.`
                );
            }

            logger.info(
                `Inventory quantity decreased for product = ${productId}`
            );

        } catch (error) {

            if (
                error instanceof BadRequestException ||
                error instanceof ItemNotFoundException ||
                error instanceof DatabaseConnectionException
            ) {
                throw error;
            }

            logger.error(
                "Failed to decrease Inventory quantity for product = " +
                productId,
                error as Error
            );

            throw new DbException(
                "Failed to decrease inventory quantity"
            );
        }
    }

    async increaseQuantity(
        productId: string,
        quantity: number,
        businessId: string,
        client?: DbConn
    ): Promise<void> {

        if (!productId || !businessId) {
            throw new BadRequestException(
                "Product ID and business ID are required"
            );
        }

        if (quantity <= 0) {
            throw new BadRequestException(
                "Quantity must be greater than zero"
            );
        }

        try {

            const conn = client ?? ConnectionManager.getConnection();


            const existing = await conn.query<InventoryRow>(
                SELECT_BY_PRODUCT_ID,
                [
                    productId,
                    businessId
                ]
            );

            if (existing.rows.length === 0) {
                throw new ItemNotFoundException(
                    `Inventory for product '${productId}' was not found.`
                );
            }

            const result = await conn.query(
                INCREASE_QUANTITY,
                [
                    quantity,
                    productId,
                    businessId
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Inventory for product '${productId}' could not be updated.`
                );
            }

            logger.info(
                `Inventory quantity increased for product = ${productId}`
            );

        } catch (error) {

            if (
                error instanceof BadRequestException ||
                error instanceof ItemNotFoundException ||
                error instanceof DatabaseConnectionException
            ) {
                throw error;
            }

            logger.error(
                "Failed to increase Inventory quantity for product = " +
                productId,
                error as Error
            );

            throw new DbException(
                "Failed to increase inventory quantity"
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
                    `Inventory with id '${id}' was not found.`
                );
            }

            logger.info(
                "Inventory with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {

            logger.error(
                "Failed to delete Inventory with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to delete inventory"
            );
        }
    }

    async readInventoryByProductId(
        productId: string,
        businessId: string,
        client?: DbConn
    ): Promise<IdentifiableInventory> {

        try {

            const conn = client ?? ConnectionManager.getConnection();


            const result = await conn.query<InventoryRow>(
                SELECT_BY_PRODUCT_ID,
                [
                    productId,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    "Inventory with productId = " +
                    productId +
                    " Not found"
                );
            }

            const row = result.rows[0];

            logger.info(
                "Inventory got: %o",
                row
            );

            return new InventoryMapper().map(row);

        } catch (error) {

            logger.error(
                "Failed to read Inventory with productId = " +
                productId,
                error as Error
            );

            throw new DbException(
                "Failed to read inventory"
            );
        }
    }


    async getStockSummary(
        businessId: string
    ): Promise<InventoryDashboardStats> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                in_stock: string;
                low_stock: string;
                out_of_stock: string;
            }>(
                GET_STOCK_SUMMARY,
                [businessId]
            );

            if (result.rows.length === 0) {
                throw new DbException(
                    "Failed to get inventory dashboard statistics"
                );
            }

            const row = result.rows[0];

            return {
                inStock: Number(row.in_stock),
                lowStock: Number(row.low_stock),
                outOfStock: Number(row.out_of_stock)
            };

        } catch (error) {

            logger.error(
                "Failed to get inventory dashboard statistics",
                error as Error
            );

            throw new DbException(
                "Failed to get inventory dashboard statistics"
            );
        }
    }


    async readPage(
        businessId: string, limit: number, offset: number, search?: string
    ): Promise<{ rows: InventoryWithStats[]; total: number }> {
        try {
            const pool = ConnectionManager.getConnection();
            const like = search ? `%${search}%` : null;

            const [data, count] = await Promise.all([
                pool.query<InventoryRow>(SELECT_INVENTORIES_PAGE, [businessId, like, limit, offset]),
                pool.query(COUNT_INVENTORIES_PAGE, [businessId, like]),
            ]);

            return {
                rows: data.rows.map((row) => new InventoryMapper().map(row)),
                total: Number(count.rows[0].total),
            };
        } catch (error) {
            logger.error("Failed to read inventories page", error as Error);
            throw new DbException("Failed to read inventories");
        }
    }
}