import { BusinessRepository } from "./repository/business.repository";
import { ConnectionManager } from "./repository/ConnectionManager";

async function testDatabase() {
    const pool = ConnectionManager.getConnection();

    const result = await pool.query(
        "SELECT NOW() AS current_time"
    );

    console.log("PostgreSQL connected:");
    console.log(result.rows[0]);
}

testDatabase();

