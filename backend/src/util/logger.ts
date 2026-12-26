import winston from 'winston';
import config from '../config';

const log= config.log;
const logConsoleFormat = winston.format.combine(
    winston.format.colorize(),
    winston.format.timestamp({ format: "HH:mm:ss" }),
    winston.format.errors({ stack: true }),
    winston.format.splat(),
    winston.format.printf(({ timestamp, level, message, stack }) => {
        return stack ? `${timestamp} [${level}]: ${message}\n${stack}` : `${timestamp} [${level}]: ${message}`;
    })

);

const logFileFormat = winston.format.combine(
    winston.format.timestamp(),
    winston.format.json(),
    winston.format.splat(),
    winston.format.errors({ stack: true })
);

const logger = winston.createLogger({
    level: "info",
    transports: [
        new winston.transports.File({ filename: `${log}/all.log`, format: logFileFormat }),
        new winston.transports.File({ filename: `${log}/error.log`, level: 'error', format: logFileFormat }),
    ],

    exceptionHandlers: [
        new winston.transports.File({ filename: `${log}/exceptions.log`, format: logFileFormat })
    ]
});

if (config.NODE_ENV == "development") {
    logger.add(new winston.transports.Console({ format: logConsoleFormat }));
}

if (config.NODE_ENV == "production") {
    logger.add(new winston.transports.Console({ format: logConsoleFormat }));
}

export default logger;