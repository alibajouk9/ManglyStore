import { Request, Response, Router } from "express";
import { ConnectionManager } from "../repository/ConnectionManager";

const route = Router();

// Health check for application status
route.get('/status', (req: Request, res: Response) => {
    res.status(200).json({ status: "OK", message: "Application is healthy" });
});

// Health check for database connection
route.get('/db', async (req: Request, res: Response) => {
    try {
        const dbHealth = await checkDatabaseConnection();
        if (dbHealth)
            res.status(200).json({ status: "OK", message: "Database connection is healthy" });
        else
            res.status(500).json({ status: "FAIL", message: "Database connection is not healthy" });
    } catch (error) {
        res.status(500).json({ status: "FAIL", message: "Error checking database health" });
    }
});

async function checkDatabaseConnection(): Promise<boolean> {
    try {
        const pool = ConnectionManager.getConnection();
        await pool.query('SELECT 1');
        return true;
    } catch {
        return false;
    }
}
export default route;