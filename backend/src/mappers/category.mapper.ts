import { IdentifiableCategory } from "../models/category.model";




export interface CategoryRow {
    id: string;
    name: string;
    business_id: string;
}

export class CategoryMapper {
    public map(data: CategoryRow): IdentifiableCategory {
        return new IdentifiableCategory(
            data.id,
            data.name,
            data.business_id
        );
    }
}

