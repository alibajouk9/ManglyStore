import {
    BusinessRow,
    BusinessRowMapper
} from "../mappers/business.mapper";

import { IdentifiableBusiness } from "../models/business.model";

import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { DbException } from "../util/exceptions/DbException";
import { InitializationException } from "../util/exceptions/InitializationException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";

import logger from "../util/logger";

import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";



const INSERT_BUSINESS = `
    INSERT INTO business (
        id,
        name,
        email,
        phone,
        address,
        status,
        created_at,
        updated_at
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
`;

const SELECT_BUSINESS = `
    SELECT *
    FROM business
    WHERE id = $1
`;

const SELECT_BY_EMAIL = `
    SELECT *
    FROM business
    WHERE email = $1
`;

const SELECT_ALL_BUSINESSES = `
    SELECT *
    FROM business
`;

const UPDATE_BUSINESS = `
    UPDATE business
    SET
        name = $1,
        email = $2,
        phone = $3,
        address = $4,
        status = $5,
        updated_at = $6
    WHERE id = $7
`;

const DELETE_BUSINESS = `
    DELETE FROM business
    WHERE id = $1
`;


export class BusinessRepository
    implements IRepository<IdentifiableBusiness> {


    async create(
        business: IdentifiableBusiness
    ): Promise<IdentifiableBusiness> {

        try {

            const pool = ConnectionManager.getConnection();

            await pool.query(
                INSERT_BUSINESS,
                [
                    business.getId(),
                    business.getName(),
                    business.getEmail(),
                    business.getPhone(),
                    business.getAddress(),
                    business.getStatus(),
                    business.getCreatedAt(),
                    business.getUpdatedAt()
                ]
            );

            logger.info(
                "Business created: %s",
                business.getId()
            );

            return business;

        } catch (error) {

            logger.error(
                "Failed to create Business",
                error as Error
            );

            throw new DbException(
                "Failed to create business"
            );
        }
    }


    async read(
        id: string,
        _businessId?: string
    ): Promise<IdentifiableBusiness> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<BusinessRow>(
                SELECT_BUSINESS,
                [id]
            );

            const row = result.rows[0];

            if (!row) {
                throw new ItemNotFoundException(
                    `Business with id '${id}' was not found`
                );
            }

            return new BusinessRowMapper().map(row);

        } catch (error) {

            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                `Failed to read Business with id = ${id}`,
                error as Error
            );

            throw new DbException(
                "Failed to read business"
            );
        }
    }


    async readAll(
        _businessId?: string
    ): Promise<IdentifiableBusiness[]> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query<BusinessRow>(
                SELECT_ALL_BUSINESSES
            );

            return result.rows.map(
                row => new BusinessRowMapper().map(row)
            );

        } catch (error) {

            logger.error(
                "Failed to read all Businesses",
                error as Error
            );

            throw new DbException(
                "Failed to read all businesses"
            );
        }
    }


    async update(
        business: IdentifiableBusiness
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();

            await pool.query(
                UPDATE_BUSINESS,
                [
                    business.getName(),
                    business.getEmail(),
                    business.getPhone(),
                    business.getAddress(),
                    business.getStatus(),
                    business.getUpdatedAt(),
                    business.getId()
                ]
            );

            logger.info(
                "Business updated: %s",
                business.getId()
            );

        } catch (error) {

            logger.error(
                `Failed to update Business with id = ${business.getId()}`,
                error as Error
            );

            throw new DbException(
                "Failed to update business"
            );
        }
    }


    async delete(
        id: string,
        _businessId?: string
    ): Promise<void> {

        try {

            const pool = ConnectionManager.getConnection();

            const result = await pool.query(
                DELETE_BUSINESS,
                [id]
            );

            if (result.rowCount === 0) {

                throw new ItemNotFoundException(
                    `Business with id '${id}' was not found`
                );
            }

            logger.info(
                "Business with id = %s deleted successfully",
                id
            );

        } catch (error) {

            if (error instanceof ItemNotFoundException) {
                throw error;
            }

            logger.error(
                `Failed to delete Business with id = ${id}`,
                error as Error
            );

            throw new DbException(
                "Failed to delete business"
            );
        }
    }

    async findByEmail(
        email: string
    ): Promise<IdentifiableBusiness | null> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<BusinessRow>(
                SELECT_BY_EMAIL,
                [email]
            );

            if (result.rows.length === 0) {
                return null;
            }

            const row = result.rows[0];

            return new BusinessRowMapper().map(row);

        } catch (error) {
            logger.error(
                "Failed to read business by email",
                error as Error
            );

            throw new DbException(
                "Failed to read business by email"
            );
        }
    }

}