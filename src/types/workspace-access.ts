import type { ModuleKey, PermissionKey } from '@/lib/module'

export type WorkspaceRole = {
    id: string
    name: string
    permissions: Partial<Record<ModuleKey, PermissionKey[]>>
}

export type WorkspaceUser = {
    id: string
    name: string
    email: string
    roleId: string
    status: 'Active' | 'Inactive'
}
