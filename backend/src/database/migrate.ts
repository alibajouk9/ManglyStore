import fs from "fs";
import path from "path";
import { Pool } from "pg";
import config from "../config";

const pool = new Pool({
    host: config.database.host,
    port: config.database.port,
    database: config.database.name,
    user: config.database.user,
    password: config.database.password,
});

const migrationsPath = path.join(__dirname, "migrations");

async function migrate() {
    const client = await pool.connect();

    try {
        await client.query("BEGIN");

        await client.query(`
            CREATE TABLE IF NOT EXISTS migrations (
                id SERIAL PRIMARY KEY,
                filename VARCHAR(255) UNIQUE NOT NULL,
                executed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
            )
        `);

        const files = fs
            .readdirSync(migrationsPath)
            .filter(file => file.endsWith(".sql"))
            .sort();

        for (const file of files) {

            const result: any|null = await client.query(
                "SELECT 1 FROM migrations WHERE filename = $1",
                [file]
            );

            if (result.rowCount > 0) {
                continue;
            }

            console.log(`Running migration: ${file}`);

            const sql = fs.readFileSync(
                path.join(migrationsPath, file),
                "utf-8"
            );

            await client.query(sql);

            await client.query(
                "INSERT INTO migrations (filename) VALUES ($1)",
                [file]
            );

            console.log(`Completed: ${file}`);
        }

        await client.query("COMMIT");

        console.log("Migrations completed successfully.");
    } catch (error) {
        await client.query("ROLLBACK");
        console.error("Migration failed:", error);
        process.exit(1);
    } finally {
        client.release();
        await pool.end();
    }
}

migrate();