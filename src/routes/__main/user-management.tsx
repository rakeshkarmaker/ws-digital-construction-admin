import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { workspaceAccessApi } from '@/api/workspace-access'
import { UserManagementUI } from '@/components/features/management/access-ui'
import type { UserRow } from '@/components/features/management/access-ui'
import { workspaceAccessKey, workspaceAccessOptions } from '@/hooks/use-workspace-access'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applySearch } from '@/lib/apply-filters'
import { hasRoutePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main/user-management')({
    beforeLoad: ({ context }) => {
        if (!hasRoutePermission(context.user, '/user-management')) throw redirect({ to: '/' })
    },
    validateSearch: z.object({ search: z.string().catch('').optional() }),
    component: UserManagementRoute,
})

function UserManagementRoute() {
    const { search = '' } = Route.useSearch()
    const query = useQuery(workspaceAccessOptions)
    const actions = useManagementRecords<UserRow>(
        workspaceAccessKey,
        'User',
        ({ id, name, email, roleId, status }) => {
            return workspaceAccessApi.saveUser({ id, name, email, roleId, status })
        },
        workspaceAccessApi.deleteUser,
    )
    const roles = query.data?.roles ?? []
    const roleNames = new Map(roles.map(({ id, name }) => [id, name]))
    const rows = (query.data?.users ?? []).map((user) => ({ ...user, role: roleNames.get(user.roleId) ?? 'Unassigned' }))

    return (
        <UserManagementUI
            actions={actions}
            roles={roles}
            rows={applySearch(rows, search.trim(), ['name', 'email', 'role', 'status'])}
            search={search}
            loading={query.isPending}
            error={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
