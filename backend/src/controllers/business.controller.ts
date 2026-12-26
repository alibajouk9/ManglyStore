import { Request, Response, NextFunction } from "express";
import { BusinessManagementService } from "../services/business.service";
import { BusinessMapper } from "../mappers/business.mapper";
import { IdentifiableBusiness } from "../models/business.model";
import { BadRequestException } from "../util/exceptions/BadRequestException";

export class BusinessController {
    private readonly businessService: BusinessManagementService;
    constructor(businessService: BusinessManagementService){
        this.businessService = businessService;
    }

    public async createBusiness(req: Request, res: Response, next: NextFunction) {
        try {
            const JsonData = req.body;
            if (!JsonData) {
                throw new BadRequestException("Business data is required");
            }
            const businessData = new BusinessMapper().map(JsonData);
            const identifiable_business = await this.businessService.createBusiness(businessData);
            res.status(201).json(identifiable_business);
        } catch (err) {
            next(err);
        }

    }

    public async readBusiness(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Business ID is required");
            }
            const identifiable_business = await this.businessService.readBusiness(id);
            res.status(200).json(identifiable_business);
        } catch (err) {
            next(err);
        }
    }

    public async readAllBusinesses(req: Request, res: Response, next: NextFunction) {
        try {
            const identifiable_businesses = await this.businessService.readAllBusinesses();
            res.status(200).json(identifiable_businesses);
        } catch (err) {
            next(err);
        }
    }

    public async updateBusiness(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Business ID is required");
            }
            const {name, email, phone, address, status} = req.body;
            if (!name || !email || !phone || !address || !status) {
                throw new BadRequestException("Business data is required");
            }
            const identifiable_business = new IdentifiableBusiness(id, name, email, phone, address, status, new Date(), new Date());
            await this.businessService.updateBusiness(identifiable_business);
            res.status(200).json(identifiable_business);
        } catch (err) {
            next(err);
        }
    }

    public async deleteBusiness(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Business ID is required");
            }
            await this.businessService.deleteBusiness(id);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }
}