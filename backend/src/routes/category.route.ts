import { Router } from "express";
import { CategoryRepository } from "../repository/category.repository";
import { CategoryManagementService } from "../services/category.service";
import { CategoryController } from "../controllers/category.controller";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const categoryRepo = new CategoryRepository();
const categoryService = new CategoryManagementService(categoryRepo);
const categoryController = new CategoryController(categoryService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_CATEGORY), categoryController.createCategory.bind(categoryController));
route.get('/', hasPermission(PERMISSION.READ_CATEGORY), categoryController.readAllCategories.bind(categoryController));
route.get('/:id', hasPermission(PERMISSION.READ_CATEGORY), categoryController.readCategory.bind(categoryController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_CATEGORY), categoryController.updateCategory.bind(categoryController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_CATEGORY), categoryController.deleteCategory.bind(categoryController));

export default route;