import { CustomerWithStats } from "../models/customer.model";


export interface CustomerRow {
    id: string;
    name: string;
    phone: string;
    address: string;
    business_id: string;
    orders: number;
    spent: number;
}

export class CustomerMapper {
    public map(data: CustomerRow): CustomerWithStats {
        return new CustomerWithStats(data.id, data.name, data.phone, data.address, data.business_id, data.orders, data.spent);
    }
}
