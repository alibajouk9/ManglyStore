import {
    ProductMapper,
    ProductRow
} from "../mappers/product.mapper";

import { IdentifiableProduct, ProductWithStats } from "../models/product.model";


import logger from "../util/logger";

import { ConnectionManager } from "./ConnectionManager";

import { DbException } from "../util/exceptions/DbException";

import {
    ItemNotFoundException
} from "../util/exceptions/ItemNotFoundException";
import { DbConn } from "./transaction";


const tableName = "products";


const INSERT_PRODUCT = `
    INSERT INTO ${tableName}
        (
            id,
            name,
            price,
            category_id,
            business_id,
            is_active
        )
    VALUES
        (
            $1,
            $2,
            $3,
            $4,
            $5,
            $6
        )
`;


const SELECT_BY_ID = `
    SELECT p.id, p.name, p.price, p.category_id, p.business_id, p.is_active, c.name As category_name
    FROM ${tableName} p
    LEFT JOIN categories c
    ON c.id = p.category_id
    WHERE p.id = $1
      AND p.business_id = $2
`;


const SELECT_ALL = `
    SELECT
        p.id,
        p.name,
        p.price,
        p.category_id,
        p.business_id,
        p.is_active,
        c.name As category_name
    FROM ${tableName} p
    LEFT JOIN categories c
        ON c.id = p.category_id
    WHERE p.business_id = $1
`;


const UPDATE_BY_ID = `
    UPDATE ${tableName}
    SET
        name = $1,
        price = $2,
        category_id = $3,
        is_active = $4
    WHERE id = $5
      AND business_id = $6
`;


const DELETE_BY_ID = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;


const COUNT_PRODUCTS_BY_BUSINESS = `
    SELECT COUNT(*) AS total_products
    FROM ${tableName}
    WHERE business_id = $1
`;



const PRODUCT_SEARCH = `
    ($2::text IS NULL OR p.name ILIKE $2 OR c.name ILIKE $2)
`;

const SELECT_PRODUCTS_PAGE = `
    SELECT p.id, p.name, p.price, p.category_id, p.business_id, p.is_active,
           c.name AS category_name
    FROM ${tableName} p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.business_id = $1 AND ${PRODUCT_SEARCH}
    ORDER BY p.name, p.id
    LIMIT $3 OFFSET $4
`;

const COUNT_PRODUCTS_PAGE = `
    SELECT COUNT(*) AS total
    FROM ${tableName} p
    LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.business_id = $1 AND ${PRODUCT_SEARCH}
`;

const PRODUCT_STATS = `
    SELECT
        COUNT(*) AS total,
        COUNT(*) FILTER (WHERE is_active) AS active,
        COUNT(*) FILTER (WHERE NOT is_active) AS inactive
    FROM ${tableName}
    WHERE business_id = $1
`;

export class ProductRepository {


    async create(
        product: IdentifiableProduct
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();


            await pool.query(
                INSERT_PRODUCT,
                [
                    product.getId(),
                    product.getName(),
                    product.getPrice(),
                    product.getCategoryId(),
                    product.getBusinessId(),
                    product.getIsActive()
                ]
            );

            logger.info("Product is created");


        } catch (error) {

            logger.error(
                "Failed to create Product",
                error as Error
            );

            throw new DbException(
                "Failed to create product"
            );
        }
    }


    async read(
        id: string,
        businessId: string,
        client?: DbConn
    ): Promise<ProductWithStats> {

        try {

            const conn = client ?? ConnectionManager.getConnection();


            const result = await conn.query<ProductRow>(
                SELECT_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rows.length === 0) {

                throw new ItemNotFoundException(
                    "Product with id = " +
                    id +
                    " Not found"
                );
            }

            const row = result.rows[0];

            logger.info(
                "Product got: %o",
                row
            );

            return new ProductMapper().map(row);

        } catch (error) {

            logger.error(
                "Failed to read Product with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to read product"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<ProductWithStats[]> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query<ProductRow>(
                SELECT_ALL,
                [
                    businessId
                ]
            );

            logger.info(
                "All Products: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new ProductMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to get all Products",
                error as Error
            );

            throw new DbException(
                "Failed to read all products"
            );
        }
    }


    async update(
        product: IdentifiableProduct
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();


            const result = await pool.query(
                UPDATE_BY_ID,
                [
                    product.getName(),
                    product.getPrice(),
                    product.getCategoryId(),
                    product.getIsActive(),
                    product.getId(),
                    product.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {

                throw new ItemNotFoundException(
                    `Product with id '${product.getId()}' was not found.`
                );
            }

            logger.info(
                "Product updated: %o",
                result
            );

        } catch (error) {

            logger.error(
                "Failed to update Product with id = " +
                product.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update product"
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
                    `Product with id '${id}' was not found.`
                );
            }

            logger.info(
                "Product with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {

            logger.error(
                "Failed to delete Product with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to delete product"
            );
        }
    }


    async countByBusinessId(
        businessId: string
    ): Promise<number> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<{
                total_products: string;
            }>(
                COUNT_PRODUCTS_BY_BUSINESS,
                [
                    businessId
                ]
            );

            if (result.rows.length === 0) {

                throw new DbException(
                    "Failed to count products"
                );
            }

            return Number(
                result.rows[0].total_products
            );

        } catch (error) {

            logger.error(
                "Failed to count products",
                error as Error
            );

            throw new DbException(
                "Failed to count products"
            );
        }
    }

    async readPage(
        businessId: string, limit: number, offset: number, search?: string
    ): Promise<{ rows: ProductWithStats[]; total: number }> {
        try {
            const pool = ConnectionManager.getConnection();
            const like = search ? `%${search}%` : null;

            const [data, count] = await Promise.all([
                pool.query<ProductRow>(SELECT_PRODUCTS_PAGE, [businessId, like, limit, offset]),
                pool.query(COUNT_PRODUCTS_PAGE, [businessId, like]),
            ]);

            return {
                rows: data.rows.map((row) => new ProductMapper().map(row)),
                total: Number(count.rows[0].total),
            };
        } catch (error) {
            logger.error("Failed to read products page", error as Error);
            throw new DbException("Failed to read products");
        }
    }

    async getStats(businessId: string) {
        try {
            const pool = ConnectionManager.getConnection();
            const result = await pool.query(PRODUCT_STATS, [businessId]);
            const row = result.rows[0];
            return {
                total: Number(row.total),
                active: Number(row.active),
                inactive: Number(row.inactive),
            };
        } catch (error) {
            logger.error("Failed to get product stats", error as Error);
            throw new DbException("Failed to get product stats");
        }
    }
}