import { OrderManagementService } from "../services/order.service";
import { Request, Response, NextFunction } from "express";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { AuthRequest } from "../config/types";
import { IdentifiableOrder, Order } from "../models/order.model";
import { ORDER_STATUS } from "../config/orderStatus";

// note moheme , 8alat 2no na3mal new Order,User ... B2alb l controller
export class OrderController {
    private readonly orderService: OrderManagementService;
    constructor(orderService: OrderManagementService) {
        this.orderService = orderService;
    }

    public async createOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const { customerId, items } = req.body;
            if (!customerId || !items) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const createdBy = authReq.user.userId;
            const order = new Order(businessId, customerId, createdBy, 0, ORDER_STATUS.pending);
            const order_Response = await this.orderService.createOrder(order, items);
            res.status(201).json(order_Response);
        } catch (error) {
            next(error);
        }
    }

    public async readOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Order ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const order = await this.orderService.readOrder(id, businessId);
            res.status(200).json(order);
        } catch (error) {
            next(error);
        }
    }

    public async readAllOrders(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const page = Number(req.query.page) || 1;
            const limit = Number(req.query.limit) || 20;
            const search = typeof req.query.search === "string" ? req.query.search : undefined;
            res.status(200).json(
                await this.orderService.readOrdersPage(authReq.user.business_id, page, limit, search)
            );
        } catch (error) { next(error); }
    }


    public async updateOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const { customerId, items, status } = req.body;
            if (!id) {
                throw new BadRequestException("Order ID is required");
            }
            if (!customerId || !items || !status) {
                throw new BadRequestException("All fields are required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const createdBy = authReq.user.userId;
            const identifiableOrder = new IdentifiableOrder(id, businessId, customerId, createdBy, 0, status);
            const updated = await this.orderService.updateOrder(identifiableOrder, items);
            res.status(200).json(updated);
        } catch (error) {
            next(error);
        }
    }

    public async deleteOrder(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Order ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.orderService.deleteOrder(id, businessId);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }


    public async getStats(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            res.status(200).json(await this.orderService.getStats(authReq.user.business_id));
        } catch (error) { next(error); }
    }
}
