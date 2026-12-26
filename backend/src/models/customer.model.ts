

export class Customer {
    private name: string;
    private phone: string;
    private address: string;
    private businessId: string;

    constructor(name: string, phone: string, address: string, businessId: string) {
        this.name = name;
        this.phone = phone;
        this.address = address;
        this.businessId = businessId;
    }

    public getName(): string {
        return this.name;
    }

    public getPhone(): string {
        return this.phone;
    }

    public getAddress(): string {
        return this.address;
    }

    public getBusinessId(): string {
        return this.businessId;
    }
}

export class IdentifiableCustomer extends Customer {
    private id: string;

    constructor(id: string, name: string, phone: string, address: string, businessId: string) {
        super(name, phone, address, businessId);
        this.id = id;
    }

    public getId(): string {
        return this.id;
    }
}

export class CustomerWithStats extends IdentifiableCustomer {
    private orders: number;
    private spent: number;

    constructor(id: string, name: string, phone: string, address: string, businessId: string, orders: number, spent: number) {
        super(id, name, phone, address, businessId);
        this.orders = orders;
        this.spent = spent;
    }

    public getOrders(): number {
        return this.orders;
    }

    public getSpent(): number {
        return this.spent;
    }
}