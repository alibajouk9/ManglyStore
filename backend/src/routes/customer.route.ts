import { Router } from "express";
import { CustomerController } from "../controllers/customer.controller";
import { CustomerManagementService } from "../services/customer.service";
import { CustomerRepository } from "../repository/customer.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const customerRepo = new CustomerRepository();
const customerService = new CustomerManagementService(customerRepo);
const customerController = new CustomerController(customerService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_CUSTOMER), customerController.createCustomer.bind(customerController));
route.get('/', hasPermission(PERMISSION.READ_CUSTOMER), customerController.readAllCustomers.bind(customerController));
route.get('/paged', hasPermission(PERMISSION.READ_CUSTOMER), customerController.readCustomersPage.bind(customerController));
route.get('/stats', hasPermission(PERMISSION.READ_CUSTOMER), customerController.getStats.bind(customerController));
route.get('/:id', hasPermission(PERMISSION.READ_CUSTOMER), customerController.readCustomer.bind(customerController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_CUSTOMER), customerController.updateCustomer.bind(customerController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_CUSTOMER), customerController.deleteCustomer.bind(customerController));


export default route;