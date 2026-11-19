import type { PermissionKey } from '@/lib/module'

/** Administrator roles for the AZ Sports dashboard */
export type AdminRole = 'ADMIN' | 'MANAGER' | 'STAFF'

/** Permissions for a specific module */
export type ModulePermissions = Record<string, PermissionKey[]>

/** Administrator account for the AZ Sports ecommerce dashboard */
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

/** Regular user type (for user management module) */
export type User = {
    id: number
    name: string
    image: string
    email: string
    joinDate?: string
    phone?: string
    orders?: number
    role?: 'User' | 'Moderator'
    verification?: 'Verified' | 'Unverified'
    status: 'Active' | 'Suspended'
}
