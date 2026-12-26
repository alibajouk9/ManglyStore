export class AuthenticationException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "AuthenticationException";
    }
}    

export class TokenExpiredException extends AuthenticationException {
    constructor(message: string) {
        super(message);
        this.name = "TokenExpiredException";
    }
}    

export class InvalidTokenException extends AuthenticationException {
    constructor(message: string) {
        super(message);
        this.name = "InvalidTokenException";
    }
}    