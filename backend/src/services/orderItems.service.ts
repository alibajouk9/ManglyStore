import { OrderItemsResponse, OrderItemsResponseMapper } from "../mappers/orderItems.mapper";
import { IdentifiableOrderItems, OrderItems } from "../models/orderItems.model";
import { CustomerRepository } from "../repository/customer.repository";
import { OrderRepository } from "../repository/order.repository";
import { OrderItemsRepository } from "../repository/orderItems.repository";
import { ProductRepository } from "../repository/product.repository";
import { DbConn } from "../repository/transaction";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";

export class OrderItemsManagementService {
    private readonly orderItemsRepo: OrderItemsRepository;
    private readonly productRepo: ProductRepository;
    private readonly customerRepo: CustomerRepository;
    private readonly orderRepo: OrderRepository;

    constructor(orderItemsRepo: OrderItemsRepository, productRepo: ProductRepository, customerRepo: CustomerRepository, orderRepo: OrderRepository) {
        this.orderItemsRepo = orderItemsRepo;
        this.productRepo = productRepo;
        this.customerRepo = customerRepo;
        this.orderRepo = orderRepo;
    }

    public async createOrderItem(orderItem: OrderItems, client?: DbConn): Promise<OrderItemsResponse> {
        this.validateOrderItem(orderItem);
        const id = uuid();
        const identifiableOrderItem = new IdentifiableOrderItems(
            id,
            orderItem.getOrderId(),
            orderItem.getProductId(),
            orderItem.getQuantity(),
            orderItem.getPrice(),
            orderItem.getBusinessId()
        );
        const res = await this.orderItemsRepo.create(identifiableOrderItem, client);
        const product = await this.productRepo.read(res.getProductId(), res.getBusinessId(), client);
        const order = await this.orderRepo.read(res.getOrderId(), res.getBusinessId(), client);
        const customer = await this.customerRepo.read(order.getCustomerId(), res.getBusinessId(), client);
        return new OrderItemsResponseMapper().map(res, product, customer);
    }


    public async readOrderItem(id: string, businessId: string): Promise<OrderItemsResponse> {
        if (!id) {
            throw new BadRequestException("Order item ID is required");
        }
        const orderItem = await this.orderItemsRepo.read(id, businessId);
        const product = await this.productRepo.read(orderItem.getProductId(), businessId);
        const order = await this.orderRepo.read(orderItem.getOrderId(), businessId);
        const customer = await this.customerRepo.read(order.getCustomerId(), businessId);
        return new OrderItemsResponseMapper().map(orderItem, product, customer);
    }

    public async readAllOrderItems(businessId: string): Promise<OrderItemsResponse[]> {
        const orderItems = await this.orderItemsRepo.readAll(businessId);
        return Promise.all(orderItems.map(async (orderItem) => {
            const product = await this.productRepo.read(orderItem.getProductId(), businessId);
            const order = await this.orderRepo.read(orderItem.getOrderId(), businessId);
            const customer = await this.customerRepo.read(order.getCustomerId(), businessId);
            return new OrderItemsResponseMapper().map(orderItem, product, customer);
        }));
    }

    public async readOrderItemsByOrderId(orderId: string, businessId: string, client?: DbConn): Promise<OrderItemsResponse[]> {
        if (!orderId) {
            throw new BadRequestException("Order ID is required");
        }

        const orderItems = await this.orderItemsRepo.readByOrderId(orderId, businessId, client);
        return Promise.all(orderItems.map(async (orderItem) => {
            const product = await this.productRepo.read(orderItem.getProductId(), businessId, client);
            const order = await this.orderRepo.read(orderItem.getOrderId(), businessId, client);
            const customer = await this.customerRepo.read(order.getCustomerId(), businessId, client);
            return new OrderItemsResponseMapper().map(orderItem, product, customer);
        }));
    }

    public async deleteOrderItemsByOrderId(orderId: string, businessId: string, client?: DbConn): Promise<void> {
        if (!orderId) {
            throw new BadRequestException("Order ID is required");
        }
        await this.orderItemsRepo.deleteByOrderId(orderId, businessId, client);
    }

    public async updateOrderItem(orderItem: IdentifiableOrderItems): Promise<void> {
        if (!orderItem) {
            throw new BadRequestException("Order item data is required");
        }

        const existing = await this.orderItemsRepo.read(orderItem.getId(), orderItem.getBusinessId());
        if (!existing) {
            throw new NotFoundException(`Order item with ID ${orderItem.getId()} not found`);
        }

        await this.orderItemsRepo.update(orderItem);
    }

    public async deleteOrderItem(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("Order item ID is required");
        }
        await this.orderItemsRepo.delete(id, businessId);
    }

    private validateOrderItem(orderItem: OrderItems): void {
        if (!orderItem.getOrderId() || !orderItem.getProductId() || orderItem.getQuantity() === undefined || orderItem.getQuantity() <= 0 || orderItem.getPrice() === undefined || orderItem.getPrice() < 0) {
            throw new BadRequestException("Order ID, product ID, a positive quantity, and a non-negative price are required");
        }
    }
}
