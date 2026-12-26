import { Router } from "express";
import { InventoryController } from "../controllers/inventory.controller";
import { InventoryManagementService } from "../services/inventory.service";
import { InventoryRepository } from "../repository/inventory.repository";
import { ProductRepository } from "../repository/product.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";


const inventoryRepo = new InventoryRepository();
const inventoryService = new InventoryManagementService(inventoryRepo);
const inventoryController = new InventoryController(inventoryService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_INVENTORY), inventoryController.createInventory.bind(inventoryController));
route.get('/', hasPermission(PERMISSION.READ_INVENTORY), inventoryController.readAllInventories.bind(inventoryController));
route.get('/paged', hasPermission(PERMISSION.READ_INVENTORY), inventoryController.readInventoriesPage.bind(inventoryController));
route.get('/stats', hasPermission(PERMISSION.READ_INVENTORY), inventoryController.getStats.bind(inventoryController));
route.get('/:id', hasPermission(PERMISSION.READ_INVENTORY), inventoryController.readInventory.bind(inventoryController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_INVENTORY), inventoryController.updateInventory.bind(inventoryController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_INVENTORY), inventoryController.deleteInventory.bind(inventoryController));

export default route;
