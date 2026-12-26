import { IdentifiableProduct, Product, ProductWithStats } from "../models/product.model";
import { ProductRepository } from "../repository/product.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { v4 as uuid } from "uuid";


export class ProductManagementService {
    private readonly productRepo: ProductRepository;
    constructor(productRepo: ProductRepository) {
        this.productRepo = productRepo;
    }

    public async createProduct(product: Product): Promise<void> {
        await this.validateProduct(product);
        const id = uuid();
        const identifiableProduct = new IdentifiableProduct(id, product.getName(), product.getPrice(), product.getCategoryId(), product.getBusinessId(), product.getIsActive());
        return await this.productRepo.create(identifiableProduct);
    }

    public async readProduct(id: string, businessId: string): Promise<ProductWithStats> {
        if (!id) {
            throw new BadRequestException("Product ID is required");
        }
        return await this.productRepo.read(id, businessId);
    }

    public async readAllProducts(businessId: string): Promise<ProductWithStats[]> {
        return await this.productRepo.readAll(businessId);
    }

    public async updateProduct(product: IdentifiableProduct): Promise<void> {
        await this.validateProduct(product);
        const existingProduct = await this.productRepo.read(product.getId(), product.getBusinessId());
        if (!existingProduct) {
            throw new BadRequestException("Product not found");
        }
        return await this.productRepo.update(product);
    }

    public async deleteProduct(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("Product ID is required");
        }
        return await this.productRepo.delete(id, businessId);
    }

    private validateProduct(product: Product): void {
        if (!product.getName() || !product.getPrice() || !product.getCategoryId() || !product.getBusinessId()) {
            throw new BadRequestException("All fields are required");
        }
        if (product.getIsActive() === undefined || product.getIsActive() === null) {
            throw new BadRequestException(
                "isActive is required"
            );
        }
    }


    public async readProductsPage(businessId: string, page: number, limit: number, search?: string) {
        const safeLimit = Math.min(Math.max(limit, 1), 100);
        const safePage = Math.max(page, 1);
        const { rows, total } = await this.productRepo.readPage(
            businessId, safeLimit, (safePage - 1) * safeLimit, search?.trim() || undefined
        );
        return { rows, total, page: safePage, limit: safeLimit };
    }

    public async getStats(businessId: string) {
        return this.productRepo.getStats(businessId);
    }
}