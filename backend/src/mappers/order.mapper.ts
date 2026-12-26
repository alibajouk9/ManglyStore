import { ORDER_STATUS } from "../config/orderStatus";
import { CustomerWithStats} from "../models/customer.model";
import { IdentifiableOrder } from "../models/order.model";
import { IdentifiableUser } from "../models/user.model";
import { IMapper } from "./IMapper";
import { OrderItemsResponse } from "./orderItems.mapper";

export interface OrderRow {
    id: string;
    order_number: number;
    business_id: string;
    customer_id: string;
    status: ORDER_STATUS;
    total_price: number;
    created_by: string;
    created_at: string;
}


export class OrderMapper
    implements IMapper<OrderRow, IdentifiableOrder> {

    map(data: OrderRow): IdentifiableOrder {

        return new IdentifiableOrder(
            data.id,
            data.business_id,
            data.customer_id,
            data.created_by,
            Number(data.total_price),
            data.status,
            Number(data.order_number),
            data.created_at
        );
    }
}


export interface OrderResponse {
    id: string;
    orderNumber: number;
    businessId: string;
    customer: {
        id: string;
        name: string;
    };
    createdBy: {
        id: string;
        name: string;
    };
    items: {
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
    }[];
    totalPrice: number;
    status: ORDER_STATUS;
}

export class OrderResponseMapper {
    map(
        order: IdentifiableOrder,
        customer: CustomerWithStats,
        user: IdentifiableUser,
        orderItems: OrderItemsResponse[]
    ): OrderResponse {

        return {
            id: order.getId(),
            orderNumber: order.getOrderNumber()!,
            businessId: order.getBusinessId(),

            customer: {
                id: customer.getId(),
                name: customer.getName()
            },

            createdBy: {
                id: user.getId(),
                name: user.getName()
            },

            items: orderItems.map(orderItem => ({
                productId: orderItem.product.id,
                productName: orderItem.product.name,
                quantity: orderItem.quantity,
                unitPrice: orderItem.price
            })),

            totalPrice: order.getTotalPrice(),
            status: order.getStatus()
        };
    }
}