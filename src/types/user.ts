import type { PermissionKey } from '@/lib/module'

/** Roles for the WS Digital Construction workspace */
export type AdminRole = 'ADMIN' | 'MANAGER' | 'STAFF'

/** Permissions for a specific module */
export type ModulePermissions = Record<string, PermissionKey[]>

/** Administrator account for the project workspace */
export interface AdminUser {
    id: string
    name: string
    email: string
    role: AdminRole
    permissions: ModulePermissions
    image: string
    phone: string
}

/** Session type returned by auth API */
export interface AuthSession {
    user: AdminUser
    expiresAt?: string
}
