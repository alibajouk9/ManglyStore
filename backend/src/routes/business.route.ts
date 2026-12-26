import { Router } from "express";
import { BusinessController } from "../controllers/business.controller";
import { BusinessManagementService } from "../services/business.service";
import { BusinessRepository } from "../repository/business.repository";
import { UserRepository } from "../repository/user.repository";
import { UserManagementService } from "../services/user.service";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const userRepo = new UserRepository();
const userService = new UserManagementService(userRepo);
const businessRepo = new BusinessRepository();
const businessService = new BusinessManagementService(businessRepo);
const businessController = new BusinessController(businessService);

const route = Router();

route.post('/', hasPermission(PERMISSION.CREATE_BUSINESS), businessController.createBusiness.bind(businessController));
route.get('/', hasPermission(PERMISSION.READ_BUSINESS), businessController.readAllBusinesses.bind(businessController));
route.get('/:id', hasPermission(PERMISSION.READ_BUSINESS), businessController.readBusiness.bind(businessController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_BUSINESS), businessController.updateBusiness.bind(businessController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_BUSINESS), businessController.deleteBusiness.bind(businessController));

export default route;
