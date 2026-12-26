import { ROLE } from "../config/roles";
import { OrderRepository } from "../repository/order.repository";
import { CustomerRepository } from "../repository/customer.repository";
import { ProductRepository } from "../repository/product.repository";
import { InventoryRepository } from "../repository/inventory.repository";
import { UnauthorizedException } from "../util/exceptions/UnauthorizedException";

export class DashboardService {
    private readonly orderRepository: OrderRepository;
    private readonly customerRepository: CustomerRepository;
    private readonly productRepository: ProductRepository;
    private readonly inventoryRepository: InventoryRepository;

    constructor(
        orderRepository: OrderRepository,
        customerRepository: CustomerRepository,
        productRepository: ProductRepository,
        inventoryRepository: InventoryRepository
    ) {
        this.orderRepository = orderRepository;
        this.customerRepository = customerRepository;
        this.productRepository = productRepository;
        this.inventoryRepository = inventoryRepository;
    }

    async getDashboard(
        userId: string,
        businessId: string,
        role: ROLE
    ) {
        if (role === ROLE.admin) {
            return this.getAdminDashboard(businessId);
        }

        if (role === ROLE.sales) {
            return this.getSalesDashboard(
                userId,
                businessId
            );
        }

        throw new UnauthorizedException("unauthorized");
    }

    private async getAdminDashboard(
        businessId: string
    ) {
        const [
            orderStats,
            customerCount,
            productCount,
            inventoryStats,
            recentOrders
        ] = await Promise.all([
            this.orderRepository.getBusinessDashboardStats(
                businessId
            ),

            this.customerRepository.countByBusinessId(
                businessId
            ),

            this.productRepository.countByBusinessId(
                businessId
            ),

            this.inventoryRepository.getStockSummary(
                businessId
            ),

            this.orderRepository.getRecentBusinessOrders(
                businessId,
                5
            )
        ]);

        return {
            role: ROLE.admin,

            stats: {
                totalCustomers: customerCount,
                totalProducts: productCount,
                totalOrders: orderStats.totalOrders,
                totalSales: orderStats.totalSales,

                pendingOrders: orderStats.pendingOrders,
                completedOrders: orderStats.completedOrders,
                cancelledOrders: orderStats.cancelledOrders,

                inventory: {
                    inStock: inventoryStats.inStock,
                    lowStock: inventoryStats.lowStock,
                    outOfStock: inventoryStats.outOfStock
                }
            },

            recentOrders
        };
    }

    private async getSalesDashboard(
        userId: string,
        businessId: string
    ) {
        const [
            orderStats,
            recentOrders
        ] = await Promise.all([
            this.orderRepository.getUserDashboardStats(
                userId,
                businessId
            ),

            this.orderRepository.getRecentUserOrders(
                userId,
                businessId,
                5
            )
        ]);

        return {
            role: ROLE.sales,

            stats: {
                totalOrders: orderStats.totalOrders,
                totalSales: orderStats.totalSales,

                pendingOrders: orderStats.pendingOrders,
                completedOrders: orderStats.completedOrders,
                cancelledOrders: orderStats.cancelledOrders
            },

            recentOrders
        };
    }
}