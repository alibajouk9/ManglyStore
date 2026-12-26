import { IdentifiableCategory } from "../models/category.model";
import { IdentifiableProduct, ProductWithStats } from "../models/product.model";
import { IMapper } from "./IMapper";


export interface ProductRow {
    id: string;
    name: string;
    price: number;
    category_id: string;
    category_name: string| null;
    business_id: string;
    is_active: boolean;
    
}

export class ProductMapper
    implements IMapper<ProductRow, ProductWithStats> {

    map(data: ProductRow): ProductWithStats {
        return new ProductWithStats(
            data.id,
            data.name,
            Number(data.price),
            data.category_id,
            data.category_name ?? "",
            data.business_id,
            data.is_active
        );
    }
}

export interface ProductResponse {
    id: string;
    name: string;
    price: number;
    category: {
        id: string;
        name: string;
    };
    business_id: string;
    isActive: boolean;
}

export class ProductResponseMapper {
    map(product: ProductWithStats): ProductResponse {
        return {
            id: product.getId(),
            name: product.getName(),
            price: product.getPrice(),
            category: {
                id: product.getCategoryId(),
                name: product.getCategoryName()
            },
            business_id: product.getBusinessId(),
            isActive: product.getIsActive()
        };
    }
}