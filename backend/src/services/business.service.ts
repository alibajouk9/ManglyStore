import { BUS_STATUS } from "../config/businessStatus";
import { Business, IdentifiableBusiness } from "../models/business.model";
import { BusinessRepository } from "../repository/business.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";



export class BusinessManagementService {
    private readonly businessRepo: BusinessRepository;
    constructor(businessRepo: BusinessRepository) {
        this.businessRepo = businessRepo;
    }

    async createBusiness(business: Business): Promise<IdentifiableBusiness> {
        await this.validateBusiness(business);
        const now = new Date();
        const existing = await this.businessRepo.findByEmail(business.getEmail());
        if (existing) {
            throw new BadRequestException("Email already in use");
        }
        const id = uuid();
        const identifiableBusiness = new IdentifiableBusiness(id, business.getName(), business.getEmail(), business.getPhone(), business.getAddress(), BUS_STATUS.active, now, now);
        return await this.businessRepo.create(identifiableBusiness);
    }

    public async readBusiness(id: string): Promise<IdentifiableBusiness> {
        if (!id) {
            throw new BadRequestException('business id is required');
        }
        const identifiable_business = await this.businessRepo.read(id);
        if (!identifiable_business) {
            throw new NotFoundException(`business with id ${id} not found`);
        }
        return identifiable_business;
    }

    public async readAllBusinesses(): Promise<IdentifiableBusiness[]> {
        return await this.businessRepo.readAll();
    }

    public async updateBusiness(business: IdentifiableBusiness): Promise<void> {
        if (!business) {
            throw new BadRequestException('business data is required');
        }
        const existing = await this.businessRepo.read(business.getId());
        if (!existing) {
            throw new NotFoundException(`business with id ${business.getId()} not found`);
        }
        const identifiable_business = new IdentifiableBusiness(business.getId(), business.getName(), business.getEmail(), business.getPhone(), business.getAddress(), business.getStatus(), existing.getCreatedAt(), business.getUpdatedAt());
        return await this.businessRepo.update(identifiable_business);
    }

    public async deleteBusiness(id: string): Promise<void> {
        if (!id) {
            throw new BadRequestException('business id is required');
        }
        return await this.businessRepo.delete(id);
    }

    private validateBusiness(business: Business): void {
        if (!business) {
            throw new BadRequestException('business data is required');
        }
    }
}