import { NextFunction, Request, Response } from "express";
import { InventoryManagementService } from "../services/inventory.service";
import { AuthRequest } from "../config/types";
import { IdentifiableInventory, Inventory } from "../models/inventory.model";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { InventoryResponseMapper } from "../mappers/inventory.mapper";

export class InventoryController {
    private readonly inventoryService: InventoryManagementService;

    constructor(inventoryService: InventoryManagementService) {
        this.inventoryService = inventoryService;
    }

    public async createInventory(req: Request, res: Response, next: NextFunction) {
        try {
            const { productId, quantity } = req.body;
            if (!productId || quantity === undefined) {
                throw new BadRequestException("All fields are required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const inventory = new Inventory(productId, quantity, businessId);
            const created = await this.inventoryService.createInventory(inventory);
            res.status(201).json(new InventoryResponseMapper().map(created));
        } catch (error) {
            next(error);
        }
    }

    public async readInventory(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Inventory ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const inventory = await this.inventoryService.readInventory(id, businessId);
            const result = new InventoryResponseMapper().map(inventory);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async readAllInventories(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const inventories = await this.inventoryService.readAllInventories(businessId);
            const result = inventories.map(inventory => new InventoryResponseMapper().map(inventory));
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async updateInventory(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const { productId, quantity } = req.body;
            if (!id) {
                throw new BadRequestException("Inventory ID is required");
            }
            if (!productId || quantity === undefined) {
                throw new BadRequestException("All fields are required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiableInventory = new IdentifiableInventory(id, productId, quantity, businessId);
            const updated = await this.inventoryService.updateInventory(identifiableInventory);
            res.status(200).json(new InventoryResponseMapper().map(updated));
        } catch (error) {
            next(error);
        }
    }

    public async deleteInventory(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Inventory ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.inventoryService.deleteInventory(id, businessId);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

    public async readInventoriesPage(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;
            const search = typeof req.query.search === "string" ? req.query.search : undefined;

            const result = await this.inventoryService.readInventoriesPage(
                authReq.user.business_id, page, limit, search
            );

            res.status(200).json({
                data: result.rows.map((i) => new InventoryResponseMapper().map(i)),
                total: result.total,
                page: result.page,
                limit: result.limit,
            });
        } catch (error) { next(error); }
    }

    public async getStats(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            res.status(200).json(await this.inventoryService.getStats(authReq.user.business_id));
        } catch (error) { next(error); }
    }
}
