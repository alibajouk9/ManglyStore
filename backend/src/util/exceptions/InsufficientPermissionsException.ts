export class InsufficientPermissionsException extends Error {
    constructor() {
        super("Insufficient permissions");
        this.name = "InsufficientPermissionsException";
    }
}  