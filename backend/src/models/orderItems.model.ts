

export class OrderItems {
    private orderId: string;
    private productId: string;
    private quantity: number;
    private price: number;
    private businessId: string;

    constructor(orderId: string, productId: string, quantity: number, price: number, businessId: string) {
        this.orderId = orderId;
        this.productId = productId;
        this.quantity = quantity;
        this.price = price;
        this.businessId = businessId;
    }

    public getOrderId(): string {
        return this.orderId;
    }

    public getProductId(): string {
        return this.productId;
    }

    public getQuantity(): number {
        return this.quantity;
    }

    public getPrice(): number {
        return this.price;
    }

    public getBusinessId(): string{
        return this.businessId;
    }
}


export class IdentifiableOrderItems extends OrderItems {
    private id: string;

    constructor(id: string, orderId: string, productId: string, quantity: number, price: number, businessId: string) {
        super(orderId, productId, quantity, price, businessId);
        this.id = id;
    }

    public getId(): string {
        return this.id;
    }
}