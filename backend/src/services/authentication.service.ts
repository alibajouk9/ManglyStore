import { Response } from "express";
import config from "../config";
import { UserPayload } from "../config/types"
import jwt from 'jsonwebtoken';
import ms from "ms";
import logger from "../util/logger";
import { AuthenticationException, InvalidTokenException, TokenExpiredException } from "../util/exceptions/AuthenticationException";


export class AuthenticationService {
    constructor(
        private secretKey = config.auth.secretKey,
        private tokenExpiration = config.auth.tokenExpiration,
        private refreshTokenExpiration = config.auth.refreshTokenExpiration
    ) { }

    generateAccessToken(payload: UserPayload): string {
        return jwt.sign(
            { userId: payload.userId, business_id: payload.business_id, role: payload.role },
            this.secretKey,
            { expiresIn: this.tokenExpiration }
        );
    }

    generateRefreshToken(payload: UserPayload): string {
        return jwt.sign(
            payload,
            this.secretKey,
            { expiresIn: this.refreshTokenExpiration }
        );
    }

    setAccessTokenIntoCookie(res: Response, accessToken: string) {
        res.cookie('token', accessToken, {
            ...this.cookieOptions(),
            maxAge: ms(this.tokenExpiration)
        })
    }

    setRefreshTokenIntoCookie(res: Response, refreshToken: string) {
        res.cookie('refreshToken', refreshToken, {
            ...this.cookieOptions(),
            maxAge: ms(this.refreshTokenExpiration)
        })
    }


    persistAuthentication(res: Response, payload: UserPayload) {
        const accessToken = this.generateAccessToken(payload);
        const refreshToken = this.generateRefreshToken(payload);
        this.setAccessTokenIntoCookie(res, accessToken);
        this.setRefreshTokenIntoCookie(res, refreshToken);
    }

    clearTokens(res: Response) {
        res.clearCookie('token', this.cookieOptions());
        res.clearCookie('refreshToken', this.cookieOptions());
    }

    verifyToken(token: string): UserPayload {
        try {
            return jwt.verify(token, this.secretKey) as UserPayload;
        } catch (error) {
            logger.error("Token verification failed", { error });
            if (error instanceof jwt.TokenExpiredError) {
                throw new TokenExpiredException("Token has expired");
            }
            if (error instanceof jwt.JsonWebTokenError) {
                throw new InvalidTokenException("Invalid token");
            }
            throw new AuthenticationException("Token verification failed");
        }
    }

    refreshToken(refreshToken: string) {
        const payload = this.verifyToken(refreshToken);
        if (!payload) {
            throw new InvalidTokenException("Invalid refresh token");
        }
        return this.generateAccessToken(payload);
    }


    private cookieOptions() {
        return {
            httpOnly: true,
            secure: config.isProduction,
            sameSite: config.isProduction ? ("none" as const) : ("lax" as const),
        };
    }
}