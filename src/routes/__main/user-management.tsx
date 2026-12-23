import { useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { z } from 'zod'
import { companiesOptions } from '@/api/companies'
import { adminUsersApi, adminUsersKey, adminUsersOptions } from '@/api/admin-users'
import { UserManagementUI } from '@/components/features/management/access-ui'
import { workspaceAccessKey, workspaceAccessOptions } from '@/hooks/use-workspace-access'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applyFilters, applySearch } from '@/lib/apply-filters'
import { hasRoutePermission } from '@/lib/permission'
import { USER_STATUS_LABELS } from '@/types/user'
import type { AdminUserInput, AdminUserRow, ManagedUser } from '@/types/user'
import type { FilterOption, FilterState } from '@/components/shared/searching'

import { ADMINISTRATOR_ROLE_ID } from '@/types/workspace-access'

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
    const queryClient = useQueryClient()
    const roles = useQuery(workspaceAccessOptions)
    const availableRoles = (roles.data ?? []).filter(({ builtIn }) => !builtIn)
    const roleOptions = availableRoles.map(({ id, name }) => ({ label: name, value: id }))
    const roleNames = new Map((roles.data ?? []).map(({ id, name }) => [id, name]))
    const users = useQuery(adminUsersOptions)
    const companies = useQuery(companiesOptions)
    const companyOptions = (companies.data ?? []).map(({ id, name }) => ({ label: name, value: id }))
    const companyNames = new Map(companyOptions.map(({ label, value }) => [value, label]))
    const companyLabel = (companyId: string | null) => (companyId ? (companyNames.get(companyId) ?? 'Company unavailable') : 'Unassigned')

    const actions = useManagementRecords<AdminUserRow, AdminUserInput>(
        adminUsersKey,
        'User',
        async (input) => {
            await adminUsersApi.save(input)
            void queryClient.invalidateQueries({ queryKey: workspaceAccessKey })
        },
        async (id) => {
            await adminUsersApi.delete(id)
            void queryClient.invalidateQueries({ queryKey: workspaceAccessKey })
        },
    )
    const toRow = (user: ManagedUser): AdminUserRow => ({
        ...user,
        companyName: companyLabel(user.companyId),
        roleName:
            user.role === 'user'
                ? 'Client user'
                : user.workspaceRoleId
                  ? (roleNames.get(user.workspaceRoleId) ?? 'Role unavailable')
                  : 'Administrator',
        statusLabel: USER_STATUS_LABELS[user.status],
    })

    const filterOptions = [
        { id: 'name', label: 'Name' },
        { id: 'email', label: 'Email' },
        {
            id: 'workspaceRoleId',
            label: 'Role',
            type: 'select',
            options: [{ label: 'Administrator', value: ADMINISTRATOR_ROLE_ID }, { label: 'Client user', value: 'client' }, ...roleOptions],
        },
        { id: 'companyId', label: 'Company', type: 'select', options: [{ label: 'Unassigned', value: 'unassigned' }, ...companyOptions] },
        {
            id: 'status',
            label: 'Status',
            type: 'select',
            options: Object.entries(USER_STATUS_LABELS)
                .filter(([value]) => value !== 'DELETED')
                .map(([value, label]) => ({ value, label })),
        },
    ] satisfies FilterOption[]
    const filtered = applyFilters((users.data ?? []).map(toRow), filters, (user, field) => {
        if (field === 'companyId') return user.companyId ?? 'unassigned'
        if (field === 'workspaceRoleId') return user.role === 'user' ? 'client' : (user.workspaceRoleId ?? ADMINISTRATOR_ROLE_ID)
        return user[field as keyof AdminUserRow]
    })

    return (
        <UserManagementUI
            actions={actions}
            companyOptions={companyOptions}
            roleOptions={roleOptions}
            rows={applySearch(filtered, search.trim(), ['name', 'email', 'companyName', 'roleName', 'statusLabel'])}
            filter={{ options: filterOptions, filters, onFiltersChange: setFilters }}
            search={search}
            loading={users.isPending || companies.isPending || roles.isPending}
            error={users.isError || companies.isError || roles.isError}
            onRetry={() => {
                void users.refetch()
                void companies.refetch()
                void roles.refetch()
            }}
        />
    )
}
