export class InvalidRoleException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InvalidRoleException";
    }
}