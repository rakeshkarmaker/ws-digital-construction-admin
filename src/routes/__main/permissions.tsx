import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'
import { adminUsersApi, adminUsersKey, adminUsersOptions } from '@/api/admin-users'
import { workspaceAccessApi } from '@/api/workspace-access'
import { PermissionsUI, RoleAssignmentDialog } from '@/components/features/management/access-ui'
import type { RoleRow } from '@/components/features/management/access-ui'
import { workspaceAccessKey, workspaceAccessOptions } from '@/hooks/use-workspace-access'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applySearch } from '@/lib/apply-filters'
import type { WorkspaceRole } from '@/types/workspace-access'

export const Route = createFileRoute('/__main/permissions')({
    beforeLoad: ({ context }) => {
        if (!context.user.isAdmin) throw redirect({ to: '/' })
    },
    validateSearch: z.object({ search: z.string().catch('').optional() }),
    component: PermissionsRoute,
})

const toRow = ({ employees, ...role }: WorkspaceRole): RoleRow => ({
    ...role,
    employees: employees.join(', '),
})

function PermissionsRoute() {
    const { search = '' } = Route.useSearch()
    const query = useQuery(workspaceAccessOptions)
    const [assigning, setAssigning] = useState<RoleRow | null>(null)
    const queryClient = useQueryClient()
    const users = useQuery({ ...adminUsersOptions, enabled: assigning !== null })
    const assignment = useMutation({
        mutationFn: ({ userId, roleId }: { userId: string; roleId: string }) => adminUsersApi.assignRole(userId, roleId),
        onSuccess: () => {
            setAssigning(null)
            void queryClient.invalidateQueries({ queryKey: workspaceAccessKey })
            void queryClient.invalidateQueries({ queryKey: adminUsersKey })
            toast.success('Role assigned')
        },
        onError: (error) => toast.error(error.message),
    })
    const actions = useManagementRecords<RoleRow>(workspaceAccessKey, 'Role', workspaceAccessApi.saveRole, workspaceAccessApi.deleteRole)

    return (
        <>
            <PermissionsUI
                onAssign={setAssigning}
                actions={actions}
                rows={applySearch((query.data ?? []).map(toRow), search.trim(), ['name', 'employees'])}
                search={search}
                loading={query.isPending}
                error={query.isError}
                onRetry={() => void query.refetch()}
            />
            {assigning && (
                <RoleAssignmentDialog
                    role={assigning}
                    options={(users.data ?? [])
                        .filter((user) => user.role === 'admin' && user.workspaceRoleId && user.workspaceRoleId !== assigning.id)
                        .map(({ id, name, email }) => ({ value: id, label: name + ' (' + email + ')' }))}
                    pending={assignment.isPending}
                    loading={users.isPending}
                    error={users.isError}
                    onRetry={() => void users.refetch()}
                    onClose={() => setAssigning(null)}
                    onAssign={(userId) => assignment.mutate({ userId, roleId: assigning.id })}
                />
            )}
        </>
    )
}
