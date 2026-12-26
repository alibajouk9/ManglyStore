import { BUS_STATUS } from "../config/businessStatus";
import { Business, IdentifiableBusiness } from "../models/business.model";
import { IMapper } from "./IMapper";

interface JsonBusiness {
    name: string;
    email: string;
    phone: string;
    address: string;
}

export class BusinessMapper implements IMapper<JsonBusiness, Business>{

    map(data: JsonBusiness): Business {
        return new Business(data.name, data.email, data.phone, data.address);
    }
}


export interface BusinessRow {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    status: BUS_STATUS;
    created_at: Date;
    updated_at: Date;
}

export class BusinessRowMapper
    implements IMapper<BusinessRow, IdentifiableBusiness> {

    map(data: BusinessRow): IdentifiableBusiness {
        return new IdentifiableBusiness(
            data.id,
            data.name,
            data.email,
            data.phone,
            data.address,
            data.status,
            data.created_at,
            data.updated_at
        );
    }
}