import { MODULE_KEYS, MODULES } from '@/lib/module'
import type { WorkspaceRole, WorkspaceUser } from '@/types/workspace-access'

let roles: WorkspaceRole[] = [
    {
        id: 'manager',
        name: 'Manager',
        permissions: {
            dashboard: ['read'],
            companies: ['read', 'update'],
            projects: ['read'],
            'user-management': ['read'],
            support: ['read'],
        },
    },
    {
        id: 'super-admin',
        name: 'Super Admin',
        permissions: Object.fromEntries(MODULE_KEYS.map((key) => [key, [...MODULES[key].permissions]])),
    },
    { id: 'maintenance', name: 'Maintenance Staff', permissions: { dashboard: ['read'], projects: ['read'], companies: ['read'] } },
    {
        id: 'accountant',
        name: 'Accountant',
        permissions: { dashboard: ['read'], companies: ['read'], projects: ['read'], support: ['read'] },
    },
]

let users: WorkspaceUser[] = [
    { id: 'jane', name: 'Jane Cooper', email: 'jane@example.com', roleId: 'manager', status: 'Active' },
    { id: 'wade', name: 'Wade Warren', email: 'wade@example.com', roleId: 'super-admin', status: 'Active' },
    { id: 'dianne', name: 'Dianne Russell', email: 'dianne@example.com', roleId: 'maintenance', status: 'Active' },
    { id: 'eleanor', name: 'Eleanor Pena', email: 'eleanor@example.com', roleId: 'accountant', status: 'Active' },
]

export const workspaceAccessApi = {
    list: async () => ({ roles, users }),
    saveRole: async (input: WorkspaceRole) => {
        if (roles.some((role) => role.id !== input.id && role.name.toLowerCase() === input.name.toLowerCase())) {
            throw new Error('A role with this name already exists.')
        }
        roles = input.id ? roles.map((role) => (role.id === input.id ? input : role)) : [...roles, { ...input, id: crypto.randomUUID() }]
    },
    deleteRole: async (id: string) => {
        if (users.some((user) => user.roleId === id)) throw new Error('Reassign employees before deleting this role.')
        roles = roles.filter((role) => role.id !== id)
    },
    saveUser: async (input: WorkspaceUser) => {
        if (!roles.some((role) => role.id === input.roleId)) throw new Error('Select an existing role.')
        if (users.some((user) => user.id !== input.id && user.email.toLowerCase() === input.email.toLowerCase())) {
            throw new Error('A user with this email already exists.')
        }
        users = input.id ? users.map((user) => (user.id === input.id ? input : user)) : [...users, { ...input, id: crypto.randomUUID() }]
    },
    deleteUser: async (id: string) => {
        users = users.filter((user) => user.id !== id)
    },
}
