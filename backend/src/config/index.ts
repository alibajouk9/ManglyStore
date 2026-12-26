import dotenv from 'dotenv';
import path from 'path';
import { StringValue } from "ms";


dotenv.config({ path: path.join(__dirname, "../../.env") })

export default {
    NODE_ENV: process.env.NODE_ENV || "development",
    isDev: process.env.NODE_ENV === "development",
    isProduction: process.env.NODE_ENV === "production",
    log: process.env.LOGDIR,
    database: {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT ?? 5432),
        name: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    },
    port: process.env.PORT ? parseInt(process.env.PORT) : 3000,
    host: process.env.HOST || "localhost",
    auth: {
        secretKey: process.env.JWT_SECRET_KEY || "secret_1234567890",
        tokenExpiration: (process.env.TOKEN_EXPIRATION || "15h") as StringValue,
        refreshTokenExpiration: (process.env.REFRESH_TOKEN_EXPIRATION || "7d") as StringValue
    }
}