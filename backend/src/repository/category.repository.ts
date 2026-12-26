import { CategoryMapper, CategoryRow } from "../mappers/category.mapper";
import { IdentifiableCategory } from "../models/category.model";
import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { InitializationException } from "../util/exceptions/InitializationException";
import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";
import { DbException } from "../util/exceptions/DbException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";

const tableName = "categories";


const INSERT_CATEGORY = `
    INSERT INTO ${tableName}
        (id, name, business_id)
    VALUES
        ($1, $2, $3)
`;

const SELECT_BY_ID = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;

const SELECT_ALL = `
    SELECT *
    FROM ${tableName}
    WHERE business_id = $1
`;

const UPDATE_BY_ID = `
    UPDATE ${tableName}
    SET name = $1
    WHERE id = $2
      AND business_id = $3
`;

const DELETE_BY_ID = `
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


export class CategoryRepository
    implements IRepository<IdentifiableCategory> {



    async create(
        category: IdentifiableCategory
    ): Promise<IdentifiableCategory> {

        try {
            const pool = ConnectionManager.getConnection();


            await pool.query(
                INSERT_CATEGORY,
                [
                    category.getId(),
                    category.getName(),
                    category.getBusinessId()
                ]
            );

            logger.info("Category is created");

            const identifiableCategory =
                new IdentifiableCategory(
                    category.getId(),
                    category.getName(),
                    category.getBusinessId()
                );

            logger.info(
                "%o",
                identifiableCategory
            );

            return identifiableCategory;

        } catch (error) {
            logger.error(
                "Failed to create Category",
                error as Error
            );

            throw new DbException(
                "Failed to create category"
            );
        }
    }


    async read(
        id: string,
        businessId: string
    ): Promise<IdentifiableCategory> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<CategoryRow>(
                SELECT_BY_ID,
                [
                    id,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    "Category with id = " +
                    id +
                    " Not found"
                );
            }

            const row = result.rows[0];

            logger.info(
                "Category got: %o",
                row
            );

            return new CategoryMapper().map(row);

        } catch (error) {
            logger.error(
                "Failed to read Category with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to read category"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<IdentifiableCategory[]> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<CategoryRow>(
                SELECT_ALL,
                [businessId]
            );

            logger.info(
                "All Categories: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new CategoryMapper().map(row)
            );

        } catch (error) {
            logger.error(
                "Failed to get all Categories",
                error as Error
            );

            throw new DbException(
                "Failed to read all categories"
            );
        }
    }


    async update(
        category: IdentifiableCategory
    ): Promise<void> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query(
                UPDATE_BY_ID,
                [
                    category.getName(),
                    category.getId(),
                    category.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `Category with id '${category.getId()}' was not found.`
                );
            }

            logger.info(
                "Category updated: %o",
                result
            );

        } catch (error) {
            logger.error(
                "Failed to update Category with id = " +
                category.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update category"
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
                    `Category with id '${id}' was not found.`
                );
            }

            logger.info(
                "Category with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {
            logger.error(
                "Failed to delete Category with id = " +
                id,
                error as Error
            );

            throw new DbException(
                "Failed to delete category"
            );
        }
    }


    async findByName(
        name: string,
        businessId: string
    ): Promise<IdentifiableCategory> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<CategoryRow>(
                SELECT_BY_NAME,
                [
                    name,
                    businessId
                ]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    "Category with name = " +
                    name +
                    " Not found"
                );
            }

            const row = result.rows[0];

            logger.info(
                "Category got: %o",
                row
            );

            return new CategoryMapper().map(row);

        } catch (error) {
            logger.error(
                "Failed to find Category with name = " +
                name,
                error as Error
            );

            throw new DbException(
                "Failed to find category"
            );
        }
    }
}