import { BUS_STATUS } from "../config/businessStatus";

export class Business {
    private name: string;
    private email: string;
    private phone: string;
    private address: string;



    constructor(name: string, email: string, phone: string, address: string) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.address = address;
    }

    public getName(): string {
        return this.name;
    }

    public getEmail(): string {
        return this.email;
    }


    public getPhone(): string {
        return this.phone;
    }

    public getAddress(): string {
        return this.address;
    }

}


export class IdentifiableBusiness extends Business {
    private id: string;
    private status: BUS_STATUS;
    private createdAt: Date;
    private updatedAt: Date;

    constructor(id: string, name: string, email: string, phone: string, address: string, status: BUS_STATUS, createdAt: Date, updatedAt: Date) {
        super(name, email, phone, address);
        this.id = id;
        this.status = status;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public getId(): string {
        return this.id;
    }


    public getStatus(): BUS_STATUS {
        return this.status;
    }

    public getCreatedAt(): Date {
        return this.createdAt;
    }

    public getUpdatedAt(): Date {
        return this.updatedAt;
    }

}