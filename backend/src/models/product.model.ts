

export class Product {
    private name: string;
    private price: number;
    private categoryId: string;
    private businessId: string;
    private isActive: boolean;

    constructor(name: string, price: number, categoryId: string, businessId: string, isActive: boolean) {
        this.name = name;
        this.price = price;
        this.categoryId = categoryId;
        this.businessId = businessId;
        this.isActive = isActive;
    }

    getName(): string {
        return this.name;
    }

    getPrice(): number {
        return this.price;
    }

    getCategoryId(): string {
        return this.categoryId;
    }

    getBusinessId(): string {
        return this.businessId;
    }

    getIsActive(): boolean {
        return this.isActive;
    }
}

export class IdentifiableProduct extends Product {
    private id: string;

    constructor(id: string, name: string, price: number, categoryId: string, businessId: string, isActive: boolean) {
        super(name, price, categoryId, businessId, isActive);
        this.id = id;
    }

    getId(): string {
        return this.id;
    }
}


export class ProductWithStats extends IdentifiableProduct {
    private categoryName: string;
    constructor(id: string, name: string, price: number, categoryId: string, categoryName: string , businessId: string, isActive: boolean) {
        super(id, name, price, categoryId, businessId, isActive);
        this.categoryName = categoryName ;
    }

    getCategoryName(): string{
        return this.categoryName;
    }
}