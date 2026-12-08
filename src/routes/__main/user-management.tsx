import { useQuery } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { z } from 'zod'
import { workspaceAccessApi } from '@/api/workspace-access'
import { UserManagementUI } from '@/components/features/management/access-ui'
import type { UserRow } from '@/components/features/management/access-ui'
import { workspaceAccessKey, workspaceAccessOptions } from '@/hooks/use-workspace-access'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applyFilters, applySearch } from '@/lib/apply-filters'
import type { FilterOption, FilterState } from '@/components/shared/searching'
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
    const [filters, setFilters] = useState<FilterState[]>([])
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
    const filterOptions = [
        { id: 'name', label: 'Name' },
        { id: 'email', label: 'Email' },
        { id: 'roleId', label: 'Role', type: 'select', options: roles.map((role) => ({ label: role.name, value: role.id })) },
        { id: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'].map((value) => ({ label: value, value })) },
    ] satisfies FilterOption[]
    const filteredRows = applyFilters(rows, filters, (user, field) => user[field as keyof UserRow])

    return (
        <UserManagementUI
            actions={actions}
            roles={roles}
            rows={applySearch(filteredRows, search.trim(), ['name', 'email', 'role', 'status'])}
            filter={{ options: filterOptions, filters, onFiltersChange: setFilters }}
            search={search}
            loading={query.isPending}
            error={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
