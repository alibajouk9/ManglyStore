import { Pool, PoolClient } from "pg";
import { ConnectionManager } from "../repository/ConnectionManager";

export type DbConn = Pool | PoolClient;

export async function withTransaction<T>(
    fn: (client: PoolClient) => Promise<T>
): Promise<T> {
    const pool = ConnectionManager.getConnection();
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await fn(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK");
        throw new Error("Failed To Create Order");
    } finally {
        client.release();
    }
}