import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { workspaceAccessApi } from '@/api/workspace-access'
import { PermissionsUI } from '@/components/features/management/access-ui'
import type { RoleRow } from '@/components/features/management/access-ui'
import { workspaceAccessKey, workspaceAccessOptions } from '@/hooks/use-workspace-access'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applySearch } from '@/lib/apply-filters'
import { hasRoutePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main/permissions')({
    beforeLoad: ({ context }) => {
        if (!hasRoutePermission(context.user, '/permissions')) throw redirect({ to: '/' })
    },
    validateSearch: z.object({ search: z.string().catch('').optional() }),
    component: PermissionsRoute,
})

function PermissionsRoute() {
    const { search = '' } = Route.useSearch()
    const query = useQuery(workspaceAccessOptions)
    const actions = useManagementRecords<RoleRow>(
        workspaceAccessKey,
        'Role',
        ({ id, name, permissions }) => {
            return workspaceAccessApi.saveRole({ id, name, permissions })
        },
        workspaceAccessApi.deleteRole,
    )
    const rows = (query.data?.roles ?? []).map((role) => ({
        ...role,
        employees:
            query.data?.users
                .filter((user) => user.roleId === role.id)
                .map((user) => user.name)
                .join(', ') ?? '',
    }))

    return (
        <PermissionsUI
            actions={actions}
            rows={applySearch(rows, search.trim(), ['name', 'employees'])}
            search={search}
            loading={query.isPending}
            error={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
