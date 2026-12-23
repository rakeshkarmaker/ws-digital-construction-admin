import type { ModuleKey, PermissionKey } from '@/lib/module'

export const ADMINISTRATOR_ROLE_ID = 'administrator'

export type WorkspaceRole = {
    id: string
    name: string
    builtIn: boolean
    permissions: Partial<Record<ModuleKey, PermissionKey[]>>
    employees: string[]
}
