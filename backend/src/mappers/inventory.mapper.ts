import { IdentifiableInventory, InventoryWithStats } from "../models/inventory.model";
import { IdentifiableProduct } from "../models/product.model";
import { IMapper } from "./IMapper";

export interface InventoryRow {
    id: string;
    product_id: string;
    product_name: string;
    quantity: number;
    business_id: string;
}

export class InventoryMapper
    implements IMapper<InventoryRow, InventoryWithStats> {

    map(data: InventoryRow): InventoryWithStats {
        return new InventoryWithStats(
            data.id,
            data.product_id,
            data.product_name,
            data.quantity,
            data.business_id
            
        );
    }
}


export interface InventoryResponse {
    id: string;
    product : {
        id: string;
        name: string;
    };
    quantity: number;
    businessId: string;
}

export class InventoryResponseMapper {
    map(inventory: InventoryWithStats): InventoryResponse {
        return {
            id: inventory.getId(),
            product: {
                id: inventory.getProductId(),
                name: inventory.getProductName()
            },
            quantity: inventory.getQuantity(),
            businessId: inventory.getBusinessId()
        };
    }
}