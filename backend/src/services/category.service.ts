import { Category, IdentifiableCategory } from "../models/category.model";
import { CategoryRepository } from "../repository/category.repository";
import { BadRequestException } from "../util/exceptions/BadRequestException";
import { NotFoundException } from "../util/exceptions/NotFoundException";
import { v4 as uuid } from "uuid";


export class CategoryManagementService {
    private readonly categoryRepo : CategoryRepository;

    constructor(categoryRepo : CategoryRepository) {
        this.categoryRepo = categoryRepo;
    }

    public async createCategory(category : Category) : Promise<IdentifiableCategory> {
        await this.validateCategory(category);
        const id = uuid();
        const identifiableCategory = new IdentifiableCategory(id, category.getName(), category.getBusinessId());
        return await this.categoryRepo.create(identifiableCategory);
    }

    public async readCategory(id : string, businessId : string) : Promise<IdentifiableCategory> {
        if(!id){
            throw new BadRequestException("Category ID is required");
        }
  
        return await this.categoryRepo.read(id, businessId);
    }

    public async readAllCategories(businessId : string) : Promise<IdentifiableCategory[]> {
        return await this.categoryRepo.readAll(businessId);
    }

    public async updateCategory(category : IdentifiableCategory) : Promise<void> {
        if(!category){
            throw new BadRequestException("Category data is required");
        }
        const existing = await this.categoryRepo.read(category.getId(), category.getBusinessId());
        if(!existing){
            throw new NotFoundException(`Category with ID ${category.getId()} not found`);
        }
        return await this.categoryRepo.update(category);
    }

    public async deleteCategory(id : string, businessId : string) : Promise<void> {
        if(!id){
            throw new BadRequestException("Category ID is required");
        }
        return await this.categoryRepo.delete(id, businessId);
    }

    public async findCategoryByName(name: string, businessId: string) : Promise<IdentifiableCategory> {
        if(!name){
            throw new BadRequestException("Category name is required");
        }
        return await this.categoryRepo.findByName(name, businessId);
    }

    private validateCategory(category: Category): void {
        if(!category.getName()){
            throw new BadRequestException("Category data is required");
        }
    }
}