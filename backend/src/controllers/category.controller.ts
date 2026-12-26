import { AuthRequest } from "../config/types";
import { Category, IdentifiableCategory } from "../models/category.model";
import { CategoryManagementService } from "../services/category.service";
import { NextFunction, Request, Response } from "express";
import { BadRequestException } from "../util/exceptions/BadRequestException";



export class CategoryController {
    private readonly categoryService: CategoryManagementService;
    constructor(categoryService: CategoryManagementService) {
        this.categoryService = categoryService;
    }

    public async createCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const { name } = req.body;
            if (!name) {
                throw new BadRequestException('category name is required');
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const category = new Category(name, businessId);
            const identifiable_category = await this.categoryService.createCategory(category);
            res.status(201).json(identifiable_category);
        } catch (err) {
            next(err);
        }
    }

    public async readCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const categoryId = req.params.id as string;
            if (!categoryId) {
                throw new BadRequestException('category id is required');
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiable_category = await this.categoryService.readCategory(categoryId, businessId);
            res.status(200).json(identifiable_category);
        } catch (err) {
            next(err);
        }
    }

    public async readAllCategories(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiable_categories = await this.categoryService.readAllCategories(businessId);
            res.status(200).json(identifiable_categories);
        } catch (err) {
            next(err);
        }
    }

    public async updateCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const categoryId = req.params.id as string;
            if (!categoryId) {
                throw new BadRequestException('category id is required');
            }
            const { name } = req.body;
            if (!name) {
                throw new BadRequestException('category name is required');
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiable_category = new IdentifiableCategory(categoryId, name, businessId);
            await this.categoryService.updateCategory(identifiable_category);
            res.status(200).send();
        } catch (err) {
            next(err);
        }
    }

    public async deleteCategory(req: Request, res: Response, next: NextFunction) {
        try {
            const categoryId = req.params.id as string;
            if (!categoryId) {
                throw new BadRequestException('category id is required');
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.categoryService.deleteCategory(categoryId, businessId);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
}