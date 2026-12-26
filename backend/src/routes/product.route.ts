import { Router } from "express";
import { ProductController } from "../controllers/product.controller";
import { ProductManagementService } from "../services/product.service";
import { ProductRepository } from "../repository/product.repository";
import { CategoryManagementService } from "../services/category.service";
import { CategoryRepository } from "../repository/category.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const productRepo = new ProductRepository();
const productService = new ProductManagementService(productRepo);
const productController = new ProductController(productService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_PRODUCT), productController.createProduct.bind(productController));
route.get('/', hasPermission(PERMISSION.READ_PRODUCT), productController.readAllProducts.bind(productController));
route.get('/paged', hasPermission(PERMISSION.READ_PRODUCT), productController.readProductsPage.bind(productController));
route.get('/stats', hasPermission(PERMISSION.READ_PRODUCT), productController.getStats.bind(productController));
route.get('/:id', hasPermission(PERMISSION.READ_PRODUCT), productController.readProduct.bind(productController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_PRODUCT), productController.updateProduct.bind(productController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_PRODUCT), productController.deleteProduct.bind(productController));

export default route;