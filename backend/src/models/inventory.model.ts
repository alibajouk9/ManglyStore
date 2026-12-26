export class Inventory {
    private productId: string;
    private quantity: number;
    private businessId: string;

    constructor(productId: string, quantity: number, businessId: string) {
        this.productId = productId;
        this.quantity = quantity;
        this.businessId = businessId;
    }

    public getProductId(): string {
        return this.productId;
    }

    public getQuantity(): number {
        return this.quantity;
    }


    public getBusinessId(): string {
        return this.businessId;
    }
}

export class IdentifiableInventory extends Inventory {
    private id: string;

    constructor(id: string, productId: string, quantity: number, businessId: string) {
        super(productId, quantity, businessId);
        this.id = id;
    }

    public getId(): string {
        return this.id;
    }
}


export class InventoryWithStats extends IdentifiableInventory {
    private productName: string;
    constructor(id: string, productId: string, productName: string, quantity: number, businessId: string) {
        super(id, productId, quantity, businessId);
        this.productName = productName;
    }

    getProductName(): string {
        return this.productName;
    }
}   