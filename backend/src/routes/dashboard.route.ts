import { Router } from "express";
import { DashboardController } from "../controllers/dashboard.controller";
import { DashboardService } from "../services/dashboard.service";

import { OrderRepository } from "../repository/order.repository";
import { CustomerRepository } from "../repository/customer.repository";
import { ProductRepository } from "../repository/product.repository";
import { InventoryRepository } from "../repository/inventory.repository";
import { authMiddleware } from "../middlewares/auth";

const route = Router();

const orderRepository = new OrderRepository();
const customerRepository = new CustomerRepository();
const productRepository = new ProductRepository();
const inventoryRepository = new InventoryRepository();

const dashboardService = new DashboardService(
    orderRepository,
    customerRepository,
    productRepository,
    inventoryRepository
);

const dashboardController =
    new DashboardController(
        dashboardService
    );

route.get("/", dashboardController.getDashboard.bind(dashboardController));

export default route;