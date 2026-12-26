import { Pool } from "pg";
import config from "../config";
import logger from "../util/logger";

export class ConnectionManager {
    private static pool: Pool | null = null;

    private constructor() { }

    public static getConnection(): Pool {
        if (!this.pool) {
            this.pool = new Pool({
                host: config.database.host,
                port: config.database.port,
                database: config.database.name,
                user: config.database.user,
                password: config.database.password,
                ssl: { rejectUnauthorized: false },

                // Maximum number of PostgreSQL connections
                max: 20,

                // Close idle connections after 30 seconds
                idleTimeoutMillis: 30000,

                // Fail connection attempts after 5 seconds
                connectionTimeoutMillis: 5000,
            });

            this.pool.on("error", (error) => {
                logger.error(
                    "Unexpected PostgreSQL pool error",
                    error as Error
                );
            });

            logger.info("PostgreSQL connection pool created");
        }

        return this.pool;
    }


    public static async close(): Promise<void> {
        if (this.pool) {
            await this.pool.end();
            this.pool = null;

            logger.info("PostgreSQL connection pool closed");
        }
    }
}