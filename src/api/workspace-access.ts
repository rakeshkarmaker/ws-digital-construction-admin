import { authenticatedRequest } from '@/api/auth'
import type { WorkspaceRole } from '@/types/workspace-access'

const path = '/admin/roles'

export const workspaceAccessApi = {
    list: () => authenticatedRequest<WorkspaceRole[]>(path, 'GET'),
    saveRole: ({ id, name, permissions }: Pick<WorkspaceRole, 'id' | 'name' | 'permissions'>) =>
        authenticatedRequest<WorkspaceRole>(id ? path + '/' + encodeURIComponent(id) : path, id ? 'PATCH' : 'POST', { name, permissions }),
    deleteRole: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id), 'DELETE'),
}
