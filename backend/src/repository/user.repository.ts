import { UserMapper, UserRow } from "../mappers/user.mapper";
import { IdentifiableUser } from "../models/user.model";
import { DatabaseConnectionException } from "../util/exceptions/DatabaseConnectionException";
import { DbException } from "../util/exceptions/DbException";
import { InitializationException } from "../util/exceptions/InitializationException";
import { ItemNotFoundException } from "../util/exceptions/ItemNotFoundException";
import logger from "../util/logger";
import { ConnectionManager } from "./ConnectionManager";
import { IRepository } from "./IRepository";


const tableName = "users";


const INSERT_USER = `
    INSERT INTO ${tableName}
        (id, name, email, password, business_id, role)
    VALUES
        ($1, $2, $3, $4, $5, $6)
`;

const SELECT_BY_ID = `
    SELECT *
    FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;

const SELECT_BY_EMAIL = `
    SELECT *
    FROM ${tableName}
    WHERE email = $1
`;

const SELECT_ALL = `
    SELECT *
    FROM ${tableName}
    WHERE business_id = $1
`;

const UPDATE_BY_ID = `
    UPDATE ${tableName}
    SET
        name = $1,
        email = $2,
        password = $3,
        role = $4
    WHERE id = $5
      AND business_id = $6
`;

const DELETE_BY_ID = `
    DELETE FROM ${tableName}
    WHERE id = $1
      AND business_id = $2
`;

const UPDATE_PASSWORD = `
    UPDATE ${tableName}
    SET password = $1
    WHERE id = $2
`;

export class UserRepository implements IRepository<IdentifiableUser> {



    async create(
        user: IdentifiableUser
    ): Promise<IdentifiableUser> {

        try {
            const pool = ConnectionManager.getConnection();


            await pool.query(
                INSERT_USER,
                [
                    user.getId(),
                    user.getName(),
                    user.getEmail(),
                    user.getPassword(),
                    user.getBusinessId(),
                    user.getRole()
                ]
            );

            logger.info("User is created");

            const identifiableUser = new IdentifiableUser(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getPassword(),
                user.getBusinessId(),
                user.getRole()
            );

            logger.info("%o", identifiableUser);

            return identifiableUser;

        } catch (error) {
            logger.error(
                "Failed to create User",
                error as Error
            );

            throw new DbException(
                "Failed to create user"
            );
        }
    }


    async read(
        id: string,
        businessId: string
    ): Promise<IdentifiableUser> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<UserRow>(
                SELECT_BY_ID,
                [id, businessId]
            );

            if (result.rows.length === 0) {
                throw new ItemNotFoundException(
                    `User with id = ${id} not found`
                );
            }

            const row = result.rows[0];

            logger.info("User got: %o", row);

            return new UserMapper().map(row);

        } catch (error) {
            logger.error(
                "Failed to read User with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to read user"
            );
        }
    }


    async readAll(
        businessId: string
    ): Promise<IdentifiableUser[]> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query<UserRow>(
                SELECT_ALL,
                [businessId]
            );

            logger.info(
                "All Users: %o",
                result.rows
            );

            return result.rows.map(
                (row) => new UserMapper().map(row)
            );

        } catch (error) {
            logger.error(
                "Failed to get all Users",
                error as Error
            );

            throw new DbException(
                "Failed to read all users"
            );
        }
    }


    async update(
        user: IdentifiableUser
    ): Promise<void> {

        try {
            const pool = ConnectionManager.getConnection();


            const result = await pool.query(
                UPDATE_BY_ID,
                [
                    user.getName(),
                    user.getEmail(),
                    user.getPassword(),
                    user.getRole(),
                    user.getId(),
                    user.getBusinessId()
                ]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `User with id '${user.getId()}' was not found.`
                );
            }

            logger.info(
                "User updated: %o",
                result
            );

        } catch (error) {
            logger.error(
                "Failed to update User with id = " +
                user.getId(),
                error as Error
            );

            throw new DbException(
                "Failed to update user"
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
                [id, businessId]
            );

            if (result.rowCount === 0) {
                throw new ItemNotFoundException(
                    `User with id '${id}' was not found.`
                );
            }

            logger.info(
                "User with id = " +
                id +
                " is deleted successfully"
            );

        } catch (error) {
            logger.error(
                "Failed to delete User with id = " + id,
                error as Error
            );

            throw new DbException(
                "Failed to delete user"
            );
        }
    }


    async findByEmail(
        email: string
    ): Promise<IdentifiableUser | null> {

        try {
            const pool = ConnectionManager.getConnection();

            if (!pool) {
                throw new DatabaseConnectionException(
                    "Failed to establish a database connection."
                );
            }

            const result = await pool.query<UserRow>(
                SELECT_BY_EMAIL,
                [email]
            );

            if (result.rows.length === 0) {
                return null;
            }

            const row = result.rows[0];

            return new UserMapper().map(row);

        } catch (error) {
            logger.error(
                "Failed to read user by email",
                error as Error
            );

            throw new DbException(
                "Failed to read user by email"
            );
        }
    }

    async updatePassword(userId: string, hashedPassword: string): Promise<void> {
        try {
            const pool = ConnectionManager.getConnection();
            const result = await pool.query(UPDATE_PASSWORD, [hashedPassword, userId]);
            if (result.rowCount === 0) {
                throw new ItemNotFoundException(`User with id '${userId}' was not found.`);
            }
        } catch (error) {
            logger.error("Failed to update password for user " + userId, error as Error);
            throw new DbException("Failed to update password");
        }
    }
}