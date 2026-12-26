import { NextFunction, Request, Response } from "express";
import { ProductManagementService } from "../services/product.service";
import { AuthRequest } from "../config/types";
import { IdentifiableProduct, Product } from "../models/product.model";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { ProductResponseMapper } from "../mappers/product.mapper";


export class ProductController {
    private readonly productService: ProductManagementService;
    constructor(productService: ProductManagementService) {
        this.productService = productService;
    }

    public async createProduct(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, price, isActive, categoryId } = req.body;
            if (!name || !price || !categoryId) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const product = new Product(name, price, categoryId, businessId, isActive);
            await this.productService.createProduct(product);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

    public async readProduct(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Product ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const product = await this.productService.readProduct(id, businessId);
            const result = new ProductResponseMapper().map(product);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async readAllProducts(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const products = await this.productService.readAllProducts(businessId);
            const result = products.map(product => new ProductResponseMapper().map(product));
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async updateProduct(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const { name, price, isActive, categoryId } = req.body;
            if (!id) {
                throw new BadRequestException("Product ID is required");
            }
            if (!name || !price || !categoryId) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiableProduct = new IdentifiableProduct(id, name, price, categoryId, businessId, isActive);
            await this.productService.updateProduct(identifiableProduct);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }

    public async deleteProduct(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Product ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.productService.deleteProduct(id, businessId);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }


    public async readProductsPage(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;
            const search = typeof req.query.search === "string" ? req.query.search : undefined;

            const result = await this.productService.readProductsPage(
                authReq.user.business_id, page, limit, search
            );

            res.status(200).json({
                data: result.rows.map((p) => new ProductResponseMapper().map(p)),
                total: result.total,
                page: result.page,
                limit: result.limit,
            });
        } catch (error) { next(error); }
    }

    public async getStats(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            res.status(200).json(await this.productService.getStats(authReq.user.business_id));
        } catch (error) { next(error); }
    }
}   