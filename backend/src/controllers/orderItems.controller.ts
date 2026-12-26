import { NextFunction, Request, Response } from "express";
import { OrderItemsManagementService } from "../services/orderItems.service";
import { AuthRequest } from "../config/types";
import { IdentifiableOrderItems, OrderItems } from "../models/orderItems.model";
import { BadRequestException } from "../util/exceptions/BadRequestException";

export class OrderItemsController {
    private readonly orderItemsService: OrderItemsManagementService;

    constructor(orderItemsService: OrderItemsManagementService) {
        this.orderItemsService = orderItemsService;
    }

    public async createOrderItem(req: Request, res: Response, next: NextFunction) {
        try {
            const { orderId, productId, quantity, price } = req.body;
            if (!orderId || !productId || quantity === undefined || price === undefined) {
                throw new BadRequestException("All fields are required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const orderItem = new OrderItems(orderId, productId, quantity, price, businessId);
            const identifiableOrderItem = await this.orderItemsService.createOrderItem(orderItem);
            res.status(201).json(identifiableOrderItem);
        } catch (error) {
            next(error);
        }
    }

    public async readOrderItem(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Order item ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const result = await this.orderItemsService.readOrderItem(id, businessId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async readAllOrderItems(req: Request, res: Response, next: NextFunction) {
        try {
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            const result = await this.orderItemsService.readAllOrderItems(businessId);
            res.status(200).json(result);
        } catch (error) {
            next(error);
        }
    }

    public async updateOrderItem(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            const { orderId, productId, quantity, price } = req.body;
            if (!id) {
                throw new BadRequestException("Order item ID is required");
            }
            if (!orderId || !productId || quantity === undefined || price === undefined) {
                throw new BadRequestException("All fields are required");
            }
            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;

            const identifiableOrderItem = new IdentifiableOrderItems(id, orderId, productId, quantity, price, businessId);
            await this.orderItemsService.updateOrderItem(identifiableOrderItem);
            res.status(200).send();
        } catch (error) {
            next(error);
        }
    }

    public async deleteOrderItem(req: Request, res: Response, next: NextFunction) {
        try {
            const id = req.params.id as string;
            if (!id) {
                throw new BadRequestException("Order item ID is required");
            }

            const authReq = req as AuthRequest;
            const businessId = authReq.user.business_id;
            await this.orderItemsService.deleteOrderItem(id, businessId);
            res.status(204).send();
        } catch (error) {
            next(error);
        }
    }
}
