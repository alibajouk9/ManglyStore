import { IdentifiableCustomer } from "../models/customer.model";
import { IdentifiableOrderItems } from "../models/orderItems.model";
import { IdentifiableProduct } from "../models/product.model";
import { IMapper } from "./IMapper";

export interface OrderItemsRow {

    id: string;

    order_id: string;

    product_id: string;

    quantity: number;

    price: number;

    business_id: string;
}


export class OrderItemsMapper
    implements IMapper<OrderItemsRow, IdentifiableOrderItems> {

    map(data: OrderItemsRow): IdentifiableOrderItems {

        return new IdentifiableOrderItems(
            data.id,
            data.order_id,
            data.product_id,
            data.quantity,
            Number(data.price),
            data.business_id
        );
    }
}


export interface OrderItemsResponse {
    id: string;
    orderId: string;
    customer: {
        id: string;
        name: string;
    };
    product: {
        id: string;
        name: string;
    };
    quantity: number;
    price: number;
    businessId: string;
}

export class OrderItemsResponseMapper {
    map(orderItem: IdentifiableOrderItems, product: IdentifiableProduct, customer: IdentifiableCustomer): OrderItemsResponse {
        return {
            id: orderItem.getId(),
            orderId: orderItem.getOrderId(),
            customer: {
                id: customer.getId(),
                name: customer.getName()
            },
            product: {
                id: product.getId(),
                name: product.getName()
            },
            quantity: orderItem.getQuantity(),
            price: orderItem.getPrice(),
            businessId: orderItem.getBusinessId()
        }
    }
}