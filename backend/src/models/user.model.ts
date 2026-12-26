export class User {
    private name: string;
    private email: string;
    private password: string;
    private businessId: string;
    private role: string;


    constructor(name: string, email: string, password: string, businessId: string, role: string) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.businessId = businessId;
        this.role = role;
    }

    getName(): string {
        return this.name;
    }

    getEmail(): string {
        return this.email;
    }

    getPassword(): string {
        return this.password;
    }

    getBusinessId(): string {
        return this.businessId;
    }

    getRole(): string {
        return this.role;
    }

    setPassword(password: string): void {
        this.password = password;
    }
}


export class IdentifiableUser extends User {
    private id: string;
    constructor(id: string, name: string, email: string, password: string, businessId: string, role: string) {
        super(name, email, password, businessId, role);
        this.id = id;
    }

    getId(): string {
        return this.id;
    }

}

