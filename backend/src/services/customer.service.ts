import { Customer, CustomerWithStats, IdentifiableCustomer } from "../models/customer.model";
import { CustomerRepository } from "../repository/customer.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";


export class CustomerManagementService {
    private readonly customerRpo: CustomerRepository;
    constructor(customerRpo: CustomerRepository) {
        this.customerRpo = customerRpo;
    }

    public async createCustomer(customer: Customer): Promise<CustomerWithStats> {
        await this.validateCustomer(customer);
        const id = uuid();
        const identifiableCustomer = new IdentifiableCustomer(id, customer.getName(), customer.getPhone(), customer.getAddress(), customer.getBusinessId());
        return await this.customerRpo.create(identifiableCustomer);
    }

    public async readCustomer(id: string, businessId: string): Promise<CustomerWithStats> {
        if (!id) {
            throw new BadRequestException("Customer ID is required");
        }
        return await this.customerRpo.read(id, businessId);
    }

    public async readAllCustomers(businessId: string): Promise<CustomerWithStats[]> {
        return await this.customerRpo.readAll(businessId);
    }

    public async updateCustomer(customer: IdentifiableCustomer): Promise<void> {
        if (!customer) {
            throw new BadRequestException("Customer data is required");
        }
        const existing = await this.customerRpo.read(customer.getId(), customer.getBusinessId());
        if (!existing) {
            throw new NotFoundException(`Customer with ID ${customer.getId()} not found`);
        }
        await this.customerRpo.update(customer);
    }

    public async deleteCustomer(id: string, businessId: string): Promise<void> {
        if (!id) {
            throw new BadRequestException("Customer ID is required");
        }
        await this.customerRpo.delete(id, businessId);
    }

    public async findCustomerByName(name: string, businessId: string): Promise<IdentifiableCustomer> {
        if (!name) {
            throw new BadRequestException("Customer name is required");
        }
        return await this.customerRpo.findCustomerByName(name, businessId);
    }

    private validateCustomer(customer: Customer): void {
        if (!customer.getName() || !customer.getPhone() || !customer.getAddress()) {
            throw new BadRequestException("All fields are required");
        }
    }

    public async readCustomersPage(businessId: string, page: number, limit: number, search?: string) {
        const safeLimit = Math.min(Math.max(limit, 1), 100);
        const safePage = Math.max(page, 1);
        const { rows, total } = await this.customerRpo.readPage(
            businessId, safeLimit, (safePage - 1) * safeLimit, search?.trim() || undefined
        );
        return { data: rows, total, page: safePage, limit: safeLimit };
    }

    public async getStats(businessId: string) {
        return this.customerRpo.getStats(businessId);
    }
}