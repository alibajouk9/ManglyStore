import { CustomerManagementService } from "../services/customer.service";
import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../config/types";
import { Customer, IdentifiableCustomer } from "../models/customer.model";
import { BadRequestException } from "../util/exceptions/BadRequestException";



export class CustomerController {
    private readonly customerService: CustomerManagementService;
    constructor(customerService: CustomerManagementService) {
        this.customerService = customerService;
    }

    public async createCustomer(req: Request, res: Response, next: NextFunction) {
        try {
            const { name, phone, address } = req.body;
            if (!name || !phone || !address) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const customer = new Customer(name, phone, address, businessId);
            const customerResponse = await this.customerService.createCustomer(customer);
            res.status(201).json(customerResponse);
        } catch (err) {
            next(err);
        }
    }

    public async readCustomer(req: Request, res: Response, next: NextFunction) {
        try {
            const customerId = req.params.id as string;
            if (!customerId) {
                throw new BadRequestException("Customer ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const customerResponse = await this.customerService.readCustomer(customerId, businessId);
            res.status(200).json(customerResponse);
        } catch (err) {
            next(err);
        }
    }

    public async readAllCustomers(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const customerResponse = await this.customerService.readAllCustomers(businessId);
            res.status(200).json(customerResponse);
        } catch (err) {
            next(err);
        }
    }

    public async updateCustomer(req: Request, res: Response, next: NextFunction) {
        try {
            const customerId = req.params.id as string;
            if (!customerId) {
                throw new BadRequestException("Customer ID is required");
            }
            const { name, phone, address } = req.body;
            if (!name || !phone || !address) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const identifiable_customer = new IdentifiableCustomer(customerId, name, phone, address, businessId);
            await this.customerService.updateCustomer(identifiable_customer);
            res.status(200).send();
        } catch (err) {
            next(err);
        }
    }

    public async deleteCustomer(req: Request, res: Response, next: NextFunction) {
        try {
            const customerId = req.params.id as string;
            if (!customerId) {
                throw new BadRequestException("Customer ID is required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.customerService.deleteCustomer(customerId, businessId);
            res.status(204).send();
        } catch (err) {
            next(err);
        }
    }

    public async readCustomersPage(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;
            const search = typeof req.query.search === "string" ? req.query.search : undefined;
            res.status(200).json(
                await this.customerService.readCustomersPage(authReq.user.business_id, page, limit, search)
            );
        } catch (err) { next(err); }
    }

    public async getStats(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            res.status(200).json(await this.customerService.getStats(authReq.user.business_id));
        } catch (err) { next(err); }
    }
}