import { ConnectionManager } from "./ConnectionManager";
import { DbException } from "../util/exceptions/DbException";
import logger from "../util/logger";

const INSERT_RESET = `
    INSERT INTO password_resets (id, user_id, token_hash, expires_at)
    VALUES ($1, $2, $3, $4)
`;

const DELETE_BY_USER = `
    DELETE FROM password_resets
    WHERE user_id = $1
`;

// Marks the token as used and returns the user in ONE atomic query,
// so the same link can never be used twice, even with parallel requests.
const CONSUME_TOKEN = `
    UPDATE password_resets
    SET used = TRUE
    WHERE token_hash = $1
      AND used = FALSE
      AND expires_at > NOW()
    RETURNING user_id
`;

export class PasswordResetRepository {

    async create(id: string, userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
        try {
            const pool = ConnectionManager.getConnection();
            await pool.query(INSERT_RESET, [id, userId, tokenHash, expiresAt]);
        } catch (error) {
            logger.error("Failed to create password reset", error as Error);
            throw new DbException("Failed to create password reset");
        }
    }

    async deleteByUser(userId: string): Promise<void> {
        try {
            const pool = ConnectionManager.getConnection();
            await pool.query(DELETE_BY_USER, [userId]);
        } catch (error) {
            logger.error("Failed to delete password resets", error as Error);
            throw new DbException("Failed to delete password resets");
        }
    }

    // returns the user id if the token is valid, otherwise null
    async consumeToken(tokenHash: string): Promise<string | null> {
        try {
            const pool = ConnectionManager.getConnection();
            const result = await pool.query<{ user_id: string }>(CONSUME_TOKEN, [tokenHash]);
            return result.rows.length === 0 ? null : result.rows[0].user_id;
        } catch (error) {
            logger.error("Failed to consume reset token", error as Error);
            throw new DbException("Failed to verify reset token");
        }
    }
}