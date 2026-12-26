import { Router } from "express";
import { OrderItemsController } from "../controllers/orderItems.controller";
import { OrderItemsManagementService } from "../services/orderItems.service";
import { OrderItemsRepository } from "../repository/orderItems.repository";
import { CustomerRepository } from "../repository/customer.repository";
import { ProductRepository } from "../repository/product.repository";
import { OrderRepository } from "../repository/order.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const orderItemsRepo = new OrderItemsRepository();
const productRepo = new ProductRepository();
const customerRepo = new CustomerRepository();
const orderRepo = new OrderRepository();
const orderItemsService = new OrderItemsManagementService(orderItemsRepo, productRepo, customerRepo, orderRepo);
const orderItemsController = new OrderItemsController(orderItemsService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_ORDER_ITEM), orderItemsController.createOrderItem.bind(orderItemsController));
route.get('/', hasPermission(PERMISSION.READ_ORDER_ITEM), orderItemsController.readAllOrderItems.bind(orderItemsController));
route.get('/:id', hasPermission(PERMISSION.READ_ORDER_ITEM), orderItemsController.readOrderItem.bind(orderItemsController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_ORDER_ITEM), orderItemsController.updateOrderItem.bind(orderItemsController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_ORDER_ITEM), orderItemsController.deleteOrderItem.bind(orderItemsController));

export default route;
