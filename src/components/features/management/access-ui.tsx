import { MODULE_KEYS, MODULES } from '@/lib/module'
import type { WorkspaceRole, WorkspaceUser } from '@/types/workspace-access'
import type { ComponentProps } from 'react'
import {
    ManagementDialogs,
    ManagementPage,
    ModuleBadge,
    RecordActions,
    RecordField,
    RecordSelect,
    RecordStatusSelect,
    RecordSubmit,
    StatusLabel,
} from './management-ui'
import type { ManagementActions } from './management-ui'

type PageProps<T extends { id: string }> = Omit<
    ComponentProps<typeof ManagementPage<T>>,
    'title' | 'description' | 'noun' | 'columns' | 'onAdd'
> & {
    actions: ManagementActions<T>
}

export type RoleRow = WorkspaceRole & { employees: string }
export type UserRow = WorkspaceUser & { role: string }

function RoleModules({ role }: { role: WorkspaceRole }) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {MODULE_KEYS.filter((key) => role.permissions[key]?.length).map((key) => (
                <ModuleBadge key={key}>{MODULES[key].title}</ModuleBadge>
            ))}
        </div>
    )
}

export function PermissionsUI({ actions, ...page }: PageProps<RoleRow>) {
    return (
        <>
            <ManagementPage
                {...page}
                title="Role Management"
                description="Manage employee roles and module access."
                noun="Role"
                onAdd={() => actions.setPanel({ kind: 'add' })}
                columns={[
                    { key: 'name', header: 'Role', render: (row) => row.name, enableSorting: false },
                    {
                        key: 'employees',
                        header: 'Assigned Employees',
                        render: (row) => row.employees || 'Unassigned',
                        enableSorting: false,
                    },
                    {
                        key: 'modules',
                        header: 'Module Mapped',
                        className: 'w-1/2 min-w-60',
                        render: (row) => <RoleModules role={row} />,
                        enableSorting: false,
                    },
                    { key: 'action', header: 'Action', render: (record) => <RecordActions record={record} actions={actions} menu /> },
                ]}
            />
            <ManagementDialogs
                noun="Role"
                actions={actions}
                details={(row) => [
                    ['Assigned employees', row.employees || 'Unassigned'],
                    [
                        'Permissions',
                        <ul className="grid gap-1">
                            {MODULE_KEYS.filter((key) => row.permissions[key]?.length).map((key) => (
                                <li key={key}>
                                    {MODULES[key].title}: {row.permissions[key]?.join(', ')}
                                </li>
                            ))}
                        </ul>,
                    ],
                ]}
                editor={(row) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            const permissions: WorkspaceRole['permissions'] = {}
                            for (const key of MODULE_KEYS) {
                                const selected = MODULES[key].permissions.filter((permission) => data.has(`${key}:${permission}`))
                                if (selected.length) permissions[key] = selected
                            }
                            actions.onSave({
                                id: row?.id ?? '',
                                name: String(data.get('name')).trim(),
                                permissions,
                                employees: row?.employees ?? '',
                            })
                        }}
                    >
                        <RecordField name="name" label="Role name" defaultValue={row?.name} pattern=".*\S.*" />
                        <fieldset className="grid gap-2">
                            <legend className="mb-2 font-medium">Module permissions</legend>
                            {MODULE_KEYS.map((key) => (
                                <fieldset key={key} className="flex flex-wrap gap-3 rounded-lg border border-border px-3 pb-2">
                                    <legend className="px-1 text-sm font-medium">{MODULES[key].title}</legend>
                                    {MODULES[key].permissions.map((permission) => (
                                        <label key={permission} className="flex items-center gap-1.5 capitalize">
                                            <input
                                                type="checkbox"
                                                name={`${key}:${permission}`}
                                                defaultChecked={row?.permissions[key]?.includes(permission)}
                                                className="accent-primary"
                                            />
                                            {permission}
                                        </label>
                                    ))}
                                </fieldset>
                            ))}
                        </fieldset>
                        <RecordSubmit busy={actions.busy} />
                    </form>
                )}
            />
        </>
    )
}

export function UserManagementUI({ actions, roles, ...page }: PageProps<UserRow> & { roles: WorkspaceRole[] }) {
    return (
        <>
            <ManagementPage
                {...page}
                title="User Management"
                description="Manage employee accounts and role assignments."
                noun="User"
                onAdd={() => actions.setPanel({ kind: 'add' })}
                columns={[
                    { key: 'name', header: 'Name', render: (row) => row.name, enableSorting: false },
                    { key: 'email', header: 'Email', render: (row) => row.email, enableSorting: false },
                    { key: 'role', header: 'Role', render: (row) => row.role, enableSorting: false },
                    { key: 'status', header: 'Status', render: (row) => <StatusLabel status={row.status} />, enableSorting: false },
                    { key: 'action', header: 'Action', render: (record) => <RecordActions record={record} actions={actions} /> },
                ]}
            />
            <ManagementDialogs
                noun="User"
                actions={actions}
                details={(row) => [
                    ['Email', row.email],
                    ['Role', row.role],
                    ['Status', row.status],
                ]}
                editor={(row) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            const roleId = String(data.get('roleId'))
                            actions.onSave({
                                id: row?.id ?? '',
                                name: String(data.get('name')).trim(),
                                email: String(data.get('email')).trim(),
                                roleId,
                                role: roles.find((role) => role.id === roleId)?.name ?? '',
                                status: data.get('status') === 'Inactive' ? 'Inactive' : 'Active',
                            })
                        }}
                    >
                        <RecordField name="name" label="Full name" defaultValue={row?.name} pattern=".*\S.*" />
                        <RecordField name="email" label="Email" type="email" defaultValue={row?.email} />
                        <RecordSelect
                            name="roleId"
                            label="Role"
                            value={row?.roleId}
                            options={roles.map((role) => ({ value: role.id, label: role.name }))}
                        />
                        {roles.length === 0 && <p className="text-muted-foreground">Add a role in Permissions before creating a user.</p>}
                        <RecordStatusSelect value={row?.status} />
                        <RecordSubmit busy={actions.busy || roles.length === 0} />
                    </form>
                )}
            />
        </>
    )
}
