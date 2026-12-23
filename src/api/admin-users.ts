import { queryOptions } from '@tanstack/react-query'
import { authenticatedRequest } from '@/api/auth'
import type { AdminUserInput, ManagedUser } from '@/types/user'

export const adminUsersKey = ['admin-users'] as const

const path = '/admin/users'

export const adminUsersApi = {
    list: () => authenticatedRequest<ManagedUser[]>(path + '/directory', 'GET'),

    save(input: AdminUserInput): Promise<ManagedUser> {
        if (input.mode === 'create') {
            const { name, email, companyId, workspaceRoleId, role, password, confirmPassword } = input
            return authenticatedRequest(path, 'POST', { name, email, companyId, workspaceRoleId, role, password, confirmPassword })
        }
        const { id, name, email, companyId, workspaceRoleId, status } = input
        return authenticatedRequest(path + '/' + encodeURIComponent(id), 'PATCH', { name, email, companyId, workspaceRoleId, status })
    },

    assignRole: (id: string, workspaceRoleId: string) =>
        authenticatedRequest<ManagedUser>(path + '/' + encodeURIComponent(id), 'PATCH', { workspaceRoleId }),

    delete: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id), 'DELETE'),
}

export const adminUsersOptions = queryOptions({ queryKey: adminUsersKey, queryFn: adminUsersApi.list, staleTime: 60_000 })
