import { TokenPayload } from './interfaces/auth.interface.js';
import { AuthorizationError } from '../shared/errors.js';

export enum Permission {
    ACCOUNTS_READ = 'accounts:read',
    ACCOUNTS_WRITE = 'accounts:write',
    ACCOUNTS_DELETE = 'accounts:delete',
    ACCOUNTS_APPROVE = 'accounts:approve',

    JOURNAL_ENTRIES_CREATE = 'journal_entries:create',
    JOURNAL_ENTRIES_READ = 'journal_entries:read',
    JOURNAL_ENTRIES_UPDATE = 'journal_entries:update',
    JOURNAL_ENTRIES_DELETE = 'journal_entries:delete',
    JOURNAL_ENTRIES_APPROVE = 'journal_entries:approve',
    JOURNAL_ENTRIES_POST = 'journal_entries:post',
    JOURNAL_ENTRIES_REVERSE = 'journal_entries:reverse',

    BUDGETS_CREATE = 'budgets:create',
    BUDGETS_READ = 'budgets:read',
    BUDGETS_UPDATE = 'budgets:update',
    BUDGETS_DELETE = 'budgets:delete',
    BUDGETS_APPROVE = 'budgets:approve',

    EXPENSES_CREATE = 'expenses:create',
    EXPENSES_READ = 'expenses:read',
    EXPENSES_UPDATE = 'expenses:update',
    EXPENSES_DELETE = 'expenses:delete',
    EXPENSES_APPROVE = 'expenses:approve',
    EXPENSES_REIMBURSE = 'expenses:reimburse',

    INVOICES_CREATE = 'invoices:create',
    INVOICES_READ = 'invoices:read',
    INVOICES_UPDATE = 'invoices:update',
    INVOICES_DELETE = 'invoices:delete',
    INVOICES_SEND = 'invoices:send',
    INVOICES_VOID = 'invoices:void',

    REPORTS_VIEW = 'reports:view',
    REPORTS_GENERATE = 'reports:generate',
    REPORTS_EXPORT = 'reports:export',
    REPORTS_SCHEDULE = 'reports:schedule',

    USERS_READ = 'users:read',
    USERS_CREATE = 'users:create',
    USERS_UPDATE = 'users:update',
    USERS_DELETE = 'users:delete',
    USERS_INVITE = 'users:invite',

    SETTINGS_READ = 'settings:read',
    SETTINGS_UPDATE = 'settings:update',

    AUDIT_VIEW = 'audit:view',

    ADMIN_ACCESS = 'admin:access'
}

export enum Role {
    ADMIN = 'admin',
    FINANCE_MANAGER = 'finance_manager',
    ACCOUNTANT = 'accountant',
    DEPARTMENT_HEAD = 'department_head',
    EMPLOYEE = 'employee',
    VIEWER = 'viewer'
}

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
    [Role.ADMIN]: Object.values(Permission),
    [Role.FINANCE_MANAGER]: [
        Permission.ACCOUNTS_READ,
        Permission.ACCOUNTS_WRITE,
        Permission.ACCOUNTS_APPROVE,
        Permission.JOURNAL_ENTRIES_CREATE,
        Permission.JOURNAL_ENTRIES_READ,
        Permission.JOURNAL_ENTRIES_UPDATE,
        Permission.JOURNAL_ENTRIES_APPROVE,
        Permission.JOURNAL_ENTRIES_POST,
        Permission.BUDGETS_CREATE,
        Permission.BUDGETS_READ,
        Permission.BUDGETS_UPDATE,
        Permission.BUDGETS_APPROVE,
        Permission.EXPENSES_READ,
        Permission.EXPENSES_UPDATE,
        Permission.EXPENSES_APPROVE,
        Permission.EXPENSES_REIMBURSE,
        Permission.INVOICES_CREATE,
        Permission.INVOICES_READ,
        Permission.INVOICES_UPDATE,
        Permission.INVOICES_SEND,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_GENERATE,
        Permission.REPORTS_EXPORT,
        Permission.REPORTS_SCHEDULE,
        Permission.USERS_READ,
        Permission.USERS_CREATE,
        Permission.USERS_UPDATE,
        Permission.SETTINGS_READ,
        Permission.SETTINGS_UPDATE,
        Permission.AUDIT_VIEW
    ],
    [Role.ACCOUNTANT]: [
        Permission.ACCOUNTS_READ,
        Permission.ACCOUNTS_WRITE,
        Permission.JOURNAL_ENTRIES_CREATE,
        Permission.JOURNAL_ENTRIES_READ,
        Permission.JOURNAL_ENTRIES_UPDATE,
        Permission.JOURNAL_ENTRIES_POST,
        Permission.BUDGETS_READ,
        Permission.EXPENSES_READ,
        Permission.EXPENSES_CREATE,
        Permission.INVOICES_CREATE,
        Permission.INVOICES_READ,
        Permission.INVOICES_UPDATE,
        Permission.INVOICES_SEND,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_GENERATE,
        Permission.REPORTS_EXPORT,
        Permission.USERS_READ,
        Permission.SETTINGS_READ
    ],
    [Role.DEPARTMENT_HEAD]: [
        Permission.ACCOUNTS_READ,
        Permission.JOURNAL_ENTRIES_READ,
        Permission.BUDGETS_READ,
        Permission.BUDGETS_UPDATE,
        Permission.EXPENSES_CREATE,
        Permission.EXPENSES_READ,
        Permission.EXPENSES_APPROVE,
        Permission.INVOICES_READ,
        Permission.REPORTS_VIEW,
        Permission.REPORTS_GENERATE,
        Permission.REPORTS_EXPORT,
        Permission.USERS_READ
    ],
    [Role.EMPLOYEE]: [
        Permission.ACCOUNTS_READ,
        Permission.JOURNAL_ENTRIES_READ,
        Permission.EXPENSES_CREATE,
        Permission.EXPENSES_READ,
        Permission.INVOICES_READ,
        Permission.REPORTS_VIEW
    ],
    [Role.VIEWER]: [
        Permission.ACCOUNTS_READ,
        Permission.REPORTS_VIEW
    ]
};

export interface RbacConfig {
    roles: typeof Role;
    permissions: typeof Permission;
    rolePermissions: typeof ROLE_PERMISSIONS;
}

export class RbacService {
    private readonly rolePermissions: Map<Role, Set<Permission>>;

    constructor(config?: Partial<RbacConfig>) {
        this.rolePermissions = new Map();

        const roles = config?.roles || Role;
        const rolePerms = config?.rolePermissions || ROLE_PERMISSIONS;

        for (const [role, permissions] of Object.entries(rolePerms)) {
            this.rolePermissions.set(role as Role, new Set(permissions as Permission[]));
        }
    }

    getPermissionsForRole(role: Role): Permission[] {
        return Array.from(this.rolePermissions.get(role) || new Set());
    }

    hasPermission(user: TokenPayload, permission: Permission): boolean {
        if (user.permissions.includes('*')) {
            return true;
        }

        return user.permissions.includes(permission);
    }

    hasAnyPermission(user: TokenPayload, permissions: Permission[]): boolean {
        return permissions.some(p => this.hasPermission(user, p));
    }

    hasAllPermissions(user: TokenPayload, permissions: Permission[]): boolean {
        return permissions.every(p => this.hasPermission(user, p));
    }

    hasRole(user: TokenPayload, role: Role | Role[]): boolean {
        const roles = Array.isArray(role) ? role : [role];
        return roles.includes(user.role as Role);
    }

    canAccessResource(user: TokenPayload, resource: { organizationId?: string }, requireOwnership?: boolean): boolean {
        if (requireOwnership && resource.organizationId !== user.organizationId) {
            return false;
        }

        if (!user.organizationId) {
            return false;
        }

        return true;
    }

    createPermissionChecker(user: TokenPayload) {
        return {
            can: (permission: Permission): boolean => this.hasPermission(user, permission),
            canAny: (permissions: Permission[]): boolean => this.hasAnyPermission(user, permissions),
            canAll: (permissions: Permission[]): boolean => this.hasAllPermissions(user, permissions),
            isRole: (role: Role | Role[]): boolean => this.hasRole(user, role),
            isAdmin: (): boolean => this.hasRole(user, Role.ADMIN)
        };
    }

    validateRoleHierarchy(grantorRole: Role, granteeRole: Role): boolean {
        const hierarchy: Record<Role, number> = {
            [Role.ADMIN]: 6,
            [Role.FINANCE_MANAGER]: 5,
            [Role.ACCOUNTANT]: 4,
            [Role.DEPARTMENT_HEAD]: 3,
            [Role.EMPLOYEE]: 2,
            [Role.VIEWER]: 1
        };

        return hierarchy[grantorRole] > hierarchy[granteeRole];
    }
}

export function requirePermission(...permissions: Permission[]) {
    return (req: any, res: any, next: any): void => {
        const user = req.user;

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
            return;
        }

        const rbacService = new RbacService();
        const hasPermission = permissions.some(p => rbacService.hasPermission(user, p));

        if (!hasPermission) {
            res.status(403).json({
                success: false,
                error: 'Insufficient permissions',
                required: permissions
            });
            return;
        }

        next();
    };
}

export function requireRole(...roles: Role[]) {
    return (req: any, res: any, next: any): void => {
        const user = req.user;

        if (!user) {
            res.status(401).json({
                success: false,
                error: 'Authentication required'
            });
            return;
        }

        const rbacService = new RbacService();
        const hasRole = roles.some(r => rbacService.hasRole(user, r));

        if (!hasRole) {
            res.status(403).json({
                success: false,
                error: 'Role not authorized',
                required: roles
            });
            return;
        }

        next();
    };
}
