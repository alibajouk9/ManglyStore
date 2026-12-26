import { IdentifiableInventory, Inventory, InventoryWithStats } from "../models/inventory.model";
import { InventoryRepository } from "../repository/inventory.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";

export class InventoryManagementService {
    private readonly inventoryRepo: InventoryRepository;

    constructor(inventoryRepo: InventoryRepository) {
        this.inventoryRepo = inventoryRepo;
    }

    public async readInventory(id: string, businessId: string): Promise<InventoryWithStats> {
        if (!id) {
            throw new BadRequestException("Inventory ID is required");
        }
        return await this.inventoryRepo.read(id, businessId);
    }

    public async readAllInventories(businessId: string): Promise<InventoryWithStats[]> {
        return await this.inventoryRepo.readAll(businessId);

    }


    public async deleteInventory(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("Inventory ID is required");
        }
        await this.inventoryRepo.delete(id, businessId);
    }

    private validateInventory(inventory: Inventory): void {
        if (!inventory.getProductId() || !inventory.getBusinessId() || inventory.getQuantity() === undefined || inventory.getQuantity() < 0) {
            throw new BadRequestException("Product ID, business ID, and a non-negative quantity are required");
        }
    }


    public async createInventory(inventory: Inventory): Promise<InventoryWithStats> {
        this.validateInventory(inventory);
        const id = uuid();
        const identifiableInventory = new IdentifiableInventory(
            id,
            inventory.getProductId(),
            inventory.getQuantity(),
            inventory.getBusinessId()
        );
        await this.inventoryRepo.create(identifiableInventory);
        return await this.inventoryRepo.read(id, inventory.getBusinessId());
    }

    public async updateInventory(inventory: IdentifiableInventory): Promise<InventoryWithStats> {
        if (!inventory) {
            throw new BadRequestException("Inventory data is required");
        }

        const existing = await this.inventoryRepo.read(inventory.getId(), inventory.getBusinessId());
        if (!existing) {
            throw new NotFoundException(`Inventory with ID ${inventory.getId()} not found`);
        }

        await this.inventoryRepo.update(inventory);
        return await this.inventoryRepo.read(inventory.getId(), inventory.getBusinessId());
    }

    public async readInventoriesPage(businessId: string, page: number, limit: number, search?: string) {
        const safeLimit = Math.min(Math.max(limit, 1), 100);
        const safePage = Math.max(page, 1);
        const { rows, total } = await this.inventoryRepo.readPage(
            businessId, safeLimit, (safePage - 1) * safeLimit, search?.trim() || undefined
        );
        return { rows, total, page: safePage, limit: safeLimit };
    }

    public async getStats(businessId: string) {
        return this.inventoryRepo.getStockSummary(businessId);
    }
}
