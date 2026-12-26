import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { UserManagementService } from "../services/user.service";
import { UserRepository } from "../repository/user.repository";
import { hasPermission } from "../middlewares/authorize";
import { PERMISSION } from "../config/roles";

const userRepo = new UserRepository();
const userService = new UserManagementService(userRepo);
const userController = new UserController(userService);

const route = Router();
route.get(
    "/me",
    userController.me.bind(userController)
);
route.post('/', hasPermission(PERMISSION.CREATE_USER), userController.createUser.bind(userController));
route.get('/', hasPermission(PERMISSION.READ_USER), userController.getAllUsers.bind(userController));
route.get('/:id', hasPermission(PERMISSION.READ_USER), userController.getUserById.bind(userController));
route.put('/:id', hasPermission(PERMISSION.UPDATE_USER), userController.updateUserById.bind(userController));
route.delete('/:id', hasPermission(PERMISSION.DELETE_USER), userController.deleteUserById.bind(userController));


export default route;