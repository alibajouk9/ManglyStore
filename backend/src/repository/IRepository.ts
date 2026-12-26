export interface IRepository <IT> {
    create(item: IT): Promise<IT>;
    read(id: string, businessId: string): Promise<IT>;
    readAll(businessId: string):Promise<IT[]>;
    update(item: IT): Promise<void>;
    delete(id: string, businessId: string): Promise<void>;
}