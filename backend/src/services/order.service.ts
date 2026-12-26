import { IdentifiableOrder, Order } from "../models/order.model";
import { OrderRepository } from "../repository/order.repository";
import { v4 as uuid } from "uuid";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { ProductRepository } from "../repository/product.repository";
import { InventoryRepository } from "../repository/inventory.repository";
import { OrderItemsManagementService } from "./orderItems.service";
import { IdentifiableOrderItems, OrderItems } from "../models/orderItems.model";
import { OrderResponse, OrderResponseMapper } from "../mappers/order.mapper";
import { CustomerRepository } from "../repository/customer.repository";
import { UserRepository } from "../repository/user.repository";
import { withTransaction } from "../repository/transaction";
import { ORDER_STATUS } from "../config/orderStatus";

export class OrderManagementService {
    private readonly orderRepo: OrderRepository;
    private readonly productRepo: ProductRepository;
    private readonly inventoryRepo: InventoryRepository;
    private readonly customerRepo: CustomerRepository;
    private readonly userRepo: UserRepository;
    private readonly orderItemsService: OrderItemsManagementService;

    constructor(orderRepo: OrderRepository, productRepo: ProductRepository, inventoryRepo: InventoryRepository, customerRepo: CustomerRepository, userRepo: UserRepository, orderItemsService: OrderItemsManagementService) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
        this.inventoryRepo = inventoryRepo;
        this.customerRepo = customerRepo;
        this.userRepo = userRepo;
        this.orderItemsService = orderItemsService;
    }

    public async createOrder(order: Order, items: any[]): Promise<OrderResponse> {
        await this.validateOrder(order);
        const id = uuid();
        const identifiableOrder = await withTransaction(async (client) => {
            let totalAmount = 0;
            for (const item of items) {
                const product = await this.productRepo.read(item.productId, order.getBusinessId(), client);
                if (!product) {
                    throw new BadRequestException(`Product with ID ${item.productId} not found`);
                }
                const inventory = await this.inventoryRepo.readInventoryByProductId(item.productId, order.getBusinessId(), client);
                if (!inventory) {
                    throw new BadRequestException(`Inventory for product with ID ${item.productId} not found`);
                }

                if (inventory.getQuantity() < item.quantity) {
                    throw new BadRequestException(`${product.getName()} does not have enough stock`);
                }
                totalAmount += product.getPrice() * item.quantity;
            }
            const newOrder = new IdentifiableOrder(id, order.getBusinessId(), order.getCustomerId(), order.getCreatedBy(), totalAmount, order.getStatus());
            await this.orderRepo.create(newOrder, client);
            for (const item of items) {
                const product = await this.productRepo.read(item.productId, order.getBusinessId(), client);
                const orderItem = new OrderItems(id, item.productId, item.quantity, product.getPrice(), product.getBusinessId());
                await this.orderItemsService.createOrderItem(orderItem, client);
                await this.inventoryRepo.decreaseQuantity(product.getId(), item.quantity, order.getBusinessId(), client);
            }
            return newOrder;
        });
        return this.orderRepo.readDetailsById(id, order.getBusinessId());
    }


    public async readAllOrders(businessId: string): Promise<OrderResponse[]> {
        const orders = await this.orderRepo.readAll(businessId);
        return Promise.all(orders.map(async (order) => {
            const customer = await this.customerRepo.read(order.getCustomerId(), order.getBusinessId());
            const user = await this.userRepo.read(order.getCreatedBy(), order.getBusinessId());
            const orderItems = await this.orderItemsService.readOrderItemsByOrderId(order.getId(), order.getBusinessId());
            return new OrderResponseMapper().map(order, customer, user, orderItems);
        }));
    }

    public async updateOrder(order: IdentifiableOrder, items: any[]): Promise<OrderResponse> {
        await this.validateOrder(order);

        await withTransaction(async (client) => {
            const existingOrder = await this.orderRepo.read(order.getId(), order.getBusinessId(), client);
            if (!existingOrder) {
                throw new BadRequestException("Order not found");
            }

            const existingItems = await this.orderItemsService.readOrderItemsByOrderId(order.getId(), order.getBusinessId(), client);
            const wasCancelled = existingOrder.getStatus() === ORDER_STATUS.cancelled;
            if (!wasCancelled) {
                for (const item of existingItems) {
                    await this.inventoryRepo.increaseQuantity(item.product.id, item.quantity, order.getBusinessId(), client);
                }
            }

            if (order.getStatus() === ORDER_STATUS.cancelled) {
                const cancelledOrder = new IdentifiableOrder(
                    order.getId(), order.getBusinessId(), order.getCustomerId(),
                    existingOrder.getCreatedBy(), 0, order.getStatus(),
                );
                await this.orderRepo.update(cancelledOrder, client);
                return;
            }

            await this.orderItemsService.deleteOrderItemsByOrderId(order.getId(), order.getBusinessId(), client);

            let totalAmount = 0;
            for (const item of items) {
                const product = await this.productRepo.read(item.productId, order.getBusinessId(), client);
                if (!product) {
                    throw new BadRequestException(`Product with ID ${item.productId} not found`);
                }
                const inventory = await this.inventoryRepo.readInventoryByProductId(item.productId, order.getBusinessId(), client);
                if (!inventory) {
                    throw new BadRequestException(`Inventory for product with ID ${item.productId} not found`);
                }
                if (inventory.getQuantity() < item.quantity) {
                    throw new BadRequestException(`${product.getName()} does not have enough stock`);
                }
                totalAmount += product.getPrice() * item.quantity;
            }

            const identifiableOrder = new IdentifiableOrder(
                order.getId(), order.getBusinessId(), order.getCustomerId(),
                existingOrder.getCreatedBy(), totalAmount, order.getStatus(),
            );
            await this.orderRepo.update(identifiableOrder, client);

            for (const item of items) {
                const product = await this.productRepo.read(item.productId, order.getBusinessId(), client);
                const orderItem = new OrderItems(order.getId(), item.productId, item.quantity, product.getPrice(), product.getBusinessId());
                await this.orderItemsService.createOrderItem(orderItem, client);
                await this.inventoryRepo.decreaseQuantity(product.getId(), item.quantity, order.getBusinessId(), client);
            }
        });
        return this.orderRepo.readDetailsById(order.getId(), order.getBusinessId());
    }

    public async deleteOrder(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("Order ID is required");
        }
        await withTransaction(async (client) => {
            const existingOrder = await this.orderRepo.read(id, businessId, client);
            if (!existingOrder) {
                throw new BadRequestException("Order not found");
            }
            const existingItems = await this.orderItemsService.readOrderItemsByOrderId(id, businessId, client);
            if (existingOrder.getStatus() !== ORDER_STATUS.cancelled) {
                for (const item of existingItems) {
                    await this.inventoryRepo.increaseQuantity(item.product.id, item.quantity, businessId, client);
                }
            }
            return await this.orderRepo.delete(id, businessId, client);
        });
    }

    private validateOrder(order: Order): void {
        if (!order.getBusinessId() || !order.getCustomerId() || !order.getCreatedBy() || order.getTotalPrice() === undefined || order.getTotalPrice() === null || !order.getStatus()) {
            throw new BadRequestException("All fields are required");
        }
    }











    public async readOrdersPage(businessId: string, page: number, limit: number, search?: string) {
        const safeLimit = Math.min(Math.max(limit, 1), 100);
        const safePage = Math.max(page, 1);
        const { rows, total } = await this.orderRepo.readPageWithDetails(
            businessId, safeLimit, (safePage - 1) * safeLimit, search?.trim() || undefined
        );
        return { data: rows, total, page: safePage, limit: safeLimit };
    }

    public async readOrder(id: string, businessId: string): Promise<OrderResponse> {
        if (!id) throw new BadRequestException("Order ID is required");
        return this.orderRepo.readDetailsById(id, businessId);
    }

    public async getStats(businessId: string) {
        return this.orderRepo.getBusinessDashboardStats(businessId);
    }
}