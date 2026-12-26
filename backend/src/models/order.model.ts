import { ORDER_STATUS } from "../config/orderStatus";


export class Order {
    private businessId: string;
    private customerId: string;
    private createdBy: string;
    private totalPrice: number;
    private status: ORDER_STATUS;
    private orderNumber?: number | undefined;
    private createdAt?: string;

    constructor(businessId: string, customerId: string, createdBy: string, totalPrice: number, status: ORDER_STATUS, orderNumber?: number, createdAt?: string) {
        this.businessId = businessId;
        this.customerId = customerId;
        this.createdBy = createdBy;
        this.totalPrice = totalPrice;
        this.status = status;
        this.orderNumber = orderNumber;
        this.createdAt = createdAt;
    }

    public getBusinessId(): string {
        return this.businessId;
    }

    public getCustomerId(): string {
        return this.customerId;
    }

    public getCreatedBy(): string {
        return this.createdBy;
    }


    public getTotalPrice(): number {
        return this.totalPrice;
    }

    public getStatus(): ORDER_STATUS {
        return this.status;
    }

    public getOrderNumber(): number|undefined{
        return this.orderNumber;
    }

    public getCreatedAt(): string | undefined{
        return this.createdAt;
    }

    public setTotalPrice(totalPrice: number): void {
        this.totalPrice = totalPrice;
    }
}


export class IdentifiableOrder extends Order {
    private id: string;

    constructor(id: string, businessId: string, customerId: string, createdBy: string, totalPrice: number, status: ORDER_STATUS, orderNumber?: number ,createdAt?: string) {
        super(businessId, customerId, createdBy, totalPrice, status, orderNumber, createdAt);
        this.id = id;
    }

    public getId(): string {
        return this.id;
    }
}