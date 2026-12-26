

export class Category {
    private name: string;
    private businessId: string;

    constructor(name: string, businessId: string) {
        this.name = name;
        this.businessId = businessId;
    }

    public getName(): string {
        return this.name;
    }

    public getBusinessId(): string {
        return this.businessId;
    }
}

export class IdentifiableCategory extends Category {
    private id: string;

    constructor(id: string, name: string, businessId: string) {
        super(name, businessId);
        this.id = id;
    }

    public getId(): string {
        return this.id;
    }
}