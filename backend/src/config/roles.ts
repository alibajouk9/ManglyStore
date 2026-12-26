export enum ROLE {
    businessManager = "business_manager",
    admin = "admin",
    sales = "sales",
};


export enum PERMISSION {
    CREATE_ORDER = "create:order",
    READ_ORDER = "read:order",
    UPDATE_ORDER = "update:order",
    DELETE_ORDER = "delete:order",
    CREATE_ORDER_ITEM = "create:order-item",
    READ_ORDER_ITEM = "read:order-item",
    UPDATE_ORDER_ITEM = "update:order-item",
    DELETE_ORDER_ITEM = "delete:order-item",
    CREATE_BUSINESS = "create:business",
    READ_BUSINESS = "read:business",
    UPDATE_BUSINESS = "update:business",
    DELETE_BUSINESS = "delete:business",
    CREATE_CATEGORY = "create:category",
    READ_CATEGORY = "read:category",
    UPDATE_CATEGORY = "update:category",
    DELETE_CATEGORY = "delete:category",
    CREATE_CUSTOMER = "create:customer",
    READ_CUSTOMER = "read:customer",
    UPDATE_CUSTOMER = "update:customer",
    DELETE_CUSTOMER = "delete:customer",
    CREATE_INVENTORY = "create:inventory",
    READ_INVENTORY = "read:inventory",
    UPDATE_INVENTORY = "update:inventory",
    DELETE_INVENTORY = "delete:inventory",
    CREATE_PRODUCT = "create:product",
    READ_PRODUCT = "read:product",
    UPDATE_PRODUCT = "update:product",
    DELETE_PRODUCT = "delete:product",
    CREATE_USER = "create:user",
    READ_USER = "read:user",
    UPDATE_USER = "update:user",
    DELETE_USER = "delete:user",
    READ_REPORT = "read:report",
    AUTH_SIGNUP = "auth:signup",
    AUTH_LOGIN = "auth:login",
    AUTH_LOGOUT = "auth:logout",
};

type RolePermissions = {
    [key in ROLE]: PERMISSION[];
};

export const rolePermissions: RolePermissions = {
    [ROLE.businessManager]: [
        PERMISSION.CREATE_BUSINESS,
        PERMISSION.READ_BUSINESS,
        PERMISSION.UPDATE_BUSINESS,
        PERMISSION.DELETE_BUSINESS,

        PERMISSION.AUTH_LOGIN,
        PERMISSION.AUTH_LOGOUT,
    ],
    [ROLE.admin]: [
        PERMISSION.CREATE_ORDER,
        PERMISSION.READ_ORDER,
        PERMISSION.UPDATE_ORDER,
        PERMISSION.DELETE_ORDER,

        PERMISSION.CREATE_ORDER_ITEM,
        PERMISSION.READ_ORDER_ITEM,
        PERMISSION.UPDATE_ORDER_ITEM,
        PERMISSION.DELETE_ORDER_ITEM,

        PERMISSION.CREATE_CATEGORY,
        PERMISSION.READ_CATEGORY,
        PERMISSION.UPDATE_CATEGORY,
        PERMISSION.DELETE_CATEGORY,

        PERMISSION.CREATE_CUSTOMER,
        PERMISSION.READ_CUSTOMER,
        PERMISSION.UPDATE_CUSTOMER,
        PERMISSION.DELETE_CUSTOMER,

        PERMISSION.CREATE_INVENTORY,
        PERMISSION.READ_INVENTORY,
        PERMISSION.UPDATE_INVENTORY,
        PERMISSION.DELETE_INVENTORY,

        PERMISSION.CREATE_PRODUCT,
        PERMISSION.READ_PRODUCT,
        PERMISSION.UPDATE_PRODUCT,
        PERMISSION.DELETE_PRODUCT,

        PERMISSION.CREATE_USER,
        PERMISSION.READ_USER,
        PERMISSION.UPDATE_USER,
        PERMISSION.DELETE_USER,

        PERMISSION.READ_REPORT,

        PERMISSION.AUTH_LOGIN,
        PERMISSION.AUTH_LOGOUT,
    ],
    [ROLE.sales]: [
        PERMISSION.CREATE_ORDER,
        PERMISSION.READ_ORDER,
        PERMISSION.UPDATE_ORDER,
        PERMISSION.DELETE_ORDER,
        PERMISSION.CREATE_CUSTOMER,
        PERMISSION.READ_CUSTOMER,
        PERMISSION.UPDATE_CUSTOMER,
        PERMISSION.DELETE_CUSTOMER,
        PERMISSION.READ_CATEGORY,
        PERMISSION.READ_PRODUCT,
        PERMISSION.READ_INVENTORY,
        PERMISSION.AUTH_LOGIN,
        PERMISSION.AUTH_LOGOUT
    ]
};
