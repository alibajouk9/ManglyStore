import { Router } from "express";
import userRoutes from "./user.route";
import businessRoutes from "./business.route";
import AuthRoutes from "./auth.route";
import { authMiddleware } from "../middlewares/auth";
import categoryRoutes from "./category.route";
import customerRoutes from "./customer.route";
import productRoutes from "./product.route";
import inventoryRoutes from "./inventory.route";
import orderItemsRoutes from "./orderItems.route";
import orderRoutes from "./order.route";
import dashboardRoutes from "./dashboard.route";
import healthRoutes from "./health.route"
import reportRoutes from "./report.route";

const routes = Router();

routes.use('/users', authMiddleware, userRoutes);
routes.use('/business', authMiddleware, businessRoutes);
routes.use('/categories', authMiddleware, categoryRoutes);
routes.use('/customers', authMiddleware, customerRoutes);
routes.use('/products', authMiddleware, productRoutes);
routes.use('/inventories', authMiddleware, inventoryRoutes);
routes.use('/order-items', authMiddleware, orderItemsRoutes);
routes.use('/orders', authMiddleware, orderRoutes);
routes.use('/dashboard', authMiddleware, dashboardRoutes);
routes.use("/reports", authMiddleware, reportRoutes);
routes.use('/auth', AuthRoutes);

routes.use('/health',healthRoutes);


export default routes;