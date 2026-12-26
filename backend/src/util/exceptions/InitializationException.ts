export class InitializationException extends Error {
    constructor(message: string) {
        super(message);
        this.name = "InitializationException";
    }
}