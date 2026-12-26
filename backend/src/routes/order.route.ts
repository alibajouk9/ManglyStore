import { Router } from "express";
import { OrderController } from "../controllers/order.controller";
import { OrderManagementService } from "../services/order.service";
import { OrderRepository } from "../repository/order.repository";
import { ProductRepository } from "../repository/product.repository";
import { InventoryRepository } from "../repository/inventory.repository";
import { OrderItemsManagementService } from "../services/orderItems.service";
import { OrderItemsRepository } from "../repository/orderItems.repository";
import { CustomerRepository } from "../repository/customer.repository";
import { UserRepository } from "../repository/user.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const orderItemsRepo = new OrderItemsRepository();
const orderRepo = new OrderRepository();
const productRepo = new ProductRepository();
const inventoryRepo = new InventoryRepository();
const customerRepo = new CustomerRepository();
const orderItemsService = new OrderItemsManagementService(orderItemsRepo, productRepo, customerRepo, orderRepo);
const userRepo = new UserRepository();
const orderService = new OrderManagementService(orderRepo, productRepo, inventoryRepo, customerRepo, userRepo, orderItemsService);
const orderController = new OrderController(orderService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_ORDER), orderController.createOrder.bind(orderController));
route.get('/', hasPermission(PERMISSION.READ_ORDER), orderController.readAllOrders.bind(orderController));
route.get('/stats', hasPermission(PERMISSION.READ_ORDER), orderController.getStats.bind(orderController));
route.get('/:id', hasPermission(PERMISSION.READ_ORDER), orderController.readOrder.bind(orderController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_ORDER), orderController.updateOrder.bind(orderController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_ORDER), orderController.deleteOrder.bind(orderController));


export default route;
