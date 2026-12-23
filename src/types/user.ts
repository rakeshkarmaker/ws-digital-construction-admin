import type { PermissionKey } from '@/lib/module'

/** Permissions for a specific module */
export type ModulePermissions = Record<string, PermissionKey[]>

/** Administrator account for the project workspace */
export interface AdminUser {
    id: string
    name: string
    email: string
    role: string
    isAdmin: boolean
    permissions: ModulePermissions
    image: string
    phone: string
}

export const USER_STATUS_LABELS = {
    ACTIVE: 'Active',
    UNVERIFIED: 'Pending verification',
    SUSPENDED: 'Suspended',
    DELETED: 'Deleted',
} as const

export type ManagedUser = {
    id: string
    role: 'admin' | 'user'
    name: string
    email: string
    companyId: string | null
    workspaceRoleId: string | null
    status: keyof typeof USER_STATUS_LABELS
}

export type AdminUserRow = ManagedUser & { companyName: string; roleName: string; statusLabel: string }

type UserFields = Pick<ManagedUser, 'id' | 'name' | 'email' | 'companyId' | 'workspaceRoleId'>

export type AdminUserInput = UserFields &
    (
        | { mode: 'create'; role: ManagedUser['role']; password: string; confirmPassword: string }
        | { mode: 'edit'; status: 'ACTIVE' | 'SUSPENDED' }
    )

/** Session type returned by auth API */
export interface AuthSession {
    user: AdminUser
    expiresAt?: string
}
