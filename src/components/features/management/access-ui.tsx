import { Plus } from 'lucide-react'
import { DataTable } from '@/components/shared/datatables'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterBuilderProps } from '@/components/shared/searching'
import { MODULE_KEYS, MODULES, WORKSPACE_MODULE_KEYS, getWorkspaceActions } from '@/lib/module'
import type { WorkspaceRole } from '@/types/workspace-access'
import type { AdminUserInput, AdminUserRow, ManagedUser } from '@/types/user'
import { Link } from '@tanstack/react-router'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { useState } from 'react'
import { ManagementDialogs, ModuleBadge, RecordActions, RecordField, RecordSelect, RecordSubmit, StatusLabel } from './management-ui'
import type { ManagementActions } from './management-ui'

type PageProps<T extends { id: string }, TInput extends { id: string } = T> = {
    rows: T[]
    search: string
    loading: boolean
    error: boolean
    onRetry: () => void
    actions: ManagementActions<T, TInput>
}

export type RoleRow = Omit<WorkspaceRole, 'employees'> & { employees: string }

function roleModuleLabels(role: RoleRow) {
    if (role.builtIn) return ['Full access']
    return MODULE_KEYS.filter((key) => role.permissions[key]?.length).map((key) => MODULES[key].title)
}

function RoleModules({ role }: { role: RoleRow }) {
    return (
        <div className="flex flex-wrap gap-1.5">
            {roleModuleLabels(role).map((label) => (
                <ModuleBadge key={label}>{label}</ModuleBadge>
            ))}
        </div>
    )
}

export function PermissionsUI({
    actions,
    onAssign,
    rows,
    search,
    loading,
    error,
    onRetry,
}: PageProps<RoleRow> & {
    onAssign: (role: RoleRow) => void
}) {
    return (
        <>
            <section className="flex min-w-0 flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <SearchInput
                            value={search}
                            aria-label="Search roles"
                            placeholder="Search roles"
                            className="h-11 max-w-sm flex-[1_1_12rem]"
                        />
                    </div>
                    <Button
                        className="h-11 rounded-xl px-4"
                        onClick={() => {
                            actions.setPanel({ kind: 'add' })
                        }}
                    >
                        <Plus aria-hidden="true" /> Add Role
                    </Button>
                </div>
                {error ? (
                    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-sm">
                        <span>Unable to load roles.</span>
                        <Button variant="outline" onClick={onRetry}>
                            Retry
                        </Button>
                    </div>
                ) : (
                    <DataTable
                        data={rows}
                        noun="roles"
                        loading={loading}
                        columns={[
                            { key: 'name', header: 'Role', render: (row) => row.name },
                            {
                                key: 'employees',
                                header: 'Assigned Employees',
                                render: (row) => row.employees || 'Unassigned',
                            },
                            {
                                key: 'modules',
                                header: 'Module Mapped',
                                accessor: (row) => roleModuleLabels(row).join(', '),
                                className: 'w-1/2 min-w-60',
                                render: (row) => <RoleModules role={row} />,
                            },
                            {
                                key: 'action',
                                header: 'Actions',
                                className: 'whitespace-nowrap',
                                render: (record) => (
                                    <RecordActions
                                        record={record}
                                        actions={actions}
                                        canEdit={!record.builtIn}
                                        canDelete={!record.builtIn}
                                        onAssign={record.builtIn ? undefined : () => onAssign(record)}
                                    />
                                ),
                            },
                        ]}
                    />
                )}
            </section>
            <ManagementDialogs
                noun="Role"
                actions={actions}
                details={(row) => [
                    ['Assigned employees', row.employees || 'Unassigned'],
                    [
                        'Permissions',
                        row.builtIn ? (
                            'Full access'
                        ) : (
                            <ul className="grid gap-1">
                                {MODULE_KEYS.filter((key) => row.permissions[key]?.length).map((key) => (
                                    <li key={key}>
                                        {MODULES[key].title}: {row.permissions[key]?.join(', ')}
                                    </li>
                                ))}
                            </ul>
                        ),
                    ],
                ]}
                editor={(row) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            const permissions: WorkspaceRole['permissions'] = {}
                            for (const key of WORKSPACE_MODULE_KEYS) {
                                const selected = getWorkspaceActions(key).filter((permission) => data.has(`${key}:${permission}`))
                                if (selected.length) permissions[key] = [...new Set(['read' as const, ...selected])]
                            }
                            actions.onSave({
                                id: row?.id ?? '',
                                name: String(data.get('name')).trim(),
                                builtIn: false,
                                permissions,
                                employees: row?.employees ?? '',
                            })
                        }}
                    >
                        <RecordField name="name" label="Role name" defaultValue={row?.name} maxLength={100} pattern=".*\S.*" />
                        <fieldset className="grid gap-2">
                            <legend className="mb-2 font-medium">Module permissions</legend>
                            {WORKSPACE_MODULE_KEYS.map((key) => (
                                <fieldset key={key} className="flex flex-wrap gap-3 rounded-lg border border-border px-3 pb-2">
                                    <legend className="px-1 text-sm font-medium">{MODULES[key].title}</legend>
                                    {getWorkspaceActions(key).map((permission) => (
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

export function RoleAssignmentDialog({
    role,
    options,
    pending,
    loading,
    error,
    onRetry,
    onClose,
    onAssign,
}: {
    role: RoleRow
    options: { label: string; value: string }[]
    pending: boolean
    loading: boolean
    error: boolean
    onRetry: () => void
    onClose: () => void
    onAssign: (userId: string) => void
}) {
    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !pending) onClose()
            }}
        >
            <DialogContent showCloseButton={!pending}>
                <DialogHeader>
                    <DialogTitle>Assign {role.name}</DialogTitle>
                    <DialogDescription>Choose an admin account. This replaces its current workspace role.</DialogDescription>
                </DialogHeader>
                {loading ? (
                    <p role="status">Loading users.</p>
                ) : error ? (
                    <Button type="button" variant="outline" onClick={onRetry}>
                        Retry loading users
                    </Button>
                ) : options.length === 0 ? (
                    <p>
                        No eligible admin accounts. You can add an admin account in{' '}
                        <Link to="/user-management" className="underline">
                            User Management
                        </Link>
                        .
                    </p>
                ) : (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const userId = new FormData(event.currentTarget).get('userId')
                            if (typeof userId === 'string' && userId) onAssign(userId)
                        }}
                    >
                        <RecordSelect name="userId" label="User" options={options} />
                        <Button type="submit" disabled={pending} className="justify-self-end">
                            {pending ? 'Assigning.' : 'Assign role'}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}

const unassignedCompany = 'unassigned'
const accountTypes = [
    { value: 'user', label: 'Client user' },
    { value: 'admin', label: 'Admin' },
]
const accessOptions = [
    { value: 'ACTIVE', label: 'Enabled' },
    { value: 'SUSPENDED', label: 'Suspended' },
]

export function UserManagementUI({
    actions,
    companyOptions,
    roleOptions,
    rows,
    search,
    loading,
    error,
    onRetry,
    filter,
}: PageProps<AdminUserRow, AdminUserInput> & {
    filter: FilterBuilderProps
    companyOptions: { label: string; value: string }[]
    roleOptions: { label: string; value: string }[]
}) {
    const [newAccountRole, setNewAccountRole] = useState<ManagedUser['role']>('user')
    return (
        <>
            <section className="flex min-w-0 flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <SearchInput
                            value={search}
                            aria-label="Search users"
                            placeholder="Search users"
                            className="h-11 max-w-sm flex-[1_1_12rem]"
                        />
                        <FilterBuilder {...filter} disabled={loading || error} />
                    </div>
                    <Button
                        className="h-11 rounded-xl px-4"
                        onClick={() => {
                            setNewAccountRole('user')
                            actions.setPanel({ kind: 'add' })
                        }}
                    >
                        <Plus aria-hidden="true" /> Add User
                    </Button>
                </div>
                {error ? (
                    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-sm">
                        <span>Unable to load users.</span>
                        <Button variant="outline" onClick={onRetry}>
                            Retry
                        </Button>
                    </div>
                ) : (
                    <DataTable
                        data={rows}
                        noun="users"
                        loading={loading}
                        columns={[
                            { key: 'name', header: 'Name', render: (row) => row.name },
                            { key: 'email', header: 'Email', render: (row) => row.email },
                            { key: 'companyName', header: 'Company', render: (row) => row.companyName },
                            { key: 'roleName', header: 'Workspace role', render: (row) => row.roleName },
                            {
                                key: 'statusLabel',
                                header: 'Status',
                                render: (row) => <StatusLabel status={row.statusLabel} />,
                            },
                            {
                                key: 'action',
                                header: 'Actions',
                                className: 'whitespace-nowrap',
                                render: (record) => (
                                    <RecordActions
                                        record={record}
                                        actions={actions}
                                        canEdit={record.role !== 'admin' || !!record.workspaceRoleId}
                                        canDelete={record.role !== 'admin' || !!record.workspaceRoleId}
                                    />
                                ),
                            },
                        ]}
                    />
                )}
            </section>
            <ManagementDialogs
                noun="User"
                actions={actions}
                details={(row) => [
                    ['Email', row.email],
                    ['Company', row.companyName],
                    ['Workspace role', row.roleName],
                    ['Status', row.statusLabel],
                ]}
                editor={(row) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            const company = data.get('companyId')
                            const role = row?.role ?? newAccountRole
                            const workspaceRoleId = data.get('workspaceRoleId')
                            if (role === 'admin' && (typeof workspaceRoleId !== 'string' || !workspaceRoleId)) {
                                toast.error('Select a workspace role for the admin account.')
                                return
                            }
                            const fields = {
                                name: String(data.get('name')).trim(),
                                email: String(data.get('email')).trim(),
                                companyId: typeof company === 'string' && company !== unassignedCompany ? company : null,
                                workspaceRoleId: role === 'admin' && typeof workspaceRoleId === 'string' ? workspaceRoleId : null,
                            }

                            if (row) {
                                actions.onSave({
                                    ...fields,
                                    id: row.id,
                                    mode: 'edit',
                                    status: data.get('status') === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE',
                                })
                                return
                            }

                            const password = String(data.get('password')).trim()
                            const confirmPassword = String(data.get('confirmPassword')).trim()
                            if (password !== confirmPassword) {
                                toast.error('Passwords do not match.')
                                return
                            }
                            actions.onSave({ ...fields, id: '', mode: 'create', role, password, confirmPassword })
                        }}
                    >
                        <RecordField name="name" label="Full name" defaultValue={row?.name} maxLength={255} pattern=".*\S.*" />
                        <RecordField name="email" label="Email" type="email" defaultValue={row?.email} maxLength={255} />
                        <RecordSelect
                            name="companyId"
                            label="Company"
                            value={row?.companyId ?? unassignedCompany}
                            options={[{ value: unassignedCompany, label: 'Unassigned' }, ...companyOptions]}
                        />
                        {!row && (
                            <RecordSelect
                                name="accountType"
                                label="Account type"
                                value={newAccountRole}
                                onValueChange={(value) => setNewAccountRole(value === 'admin' ? 'admin' : 'user')}
                                options={accountTypes}
                            />
                        )}
                        {(row?.role ?? newAccountRole) === 'admin' &&
                            (roleOptions.length > 0 ? (
                                <RecordSelect
                                    name="workspaceRoleId"
                                    label="Workspace role"
                                    value={row?.workspaceRoleId ?? undefined}
                                    options={roleOptions}
                                />
                            ) : (
                                <p className="text-sm text-muted-foreground">
                                    Create an admin workspace role in{' '}
                                    <Link to="/permissions" className="underline">
                                        Permissions
                                    </Link>{' '}
                                    first.
                                </p>
                            ))}
                        {row ? (
                            <RecordSelect
                                name="status"
                                label="Account access"
                                value={row.status === 'SUSPENDED' ? 'SUSPENDED' : 'ACTIVE'}
                                options={accessOptions}
                            />
                        ) : (
                            <>
                                <RecordField
                                    name="password"
                                    label="Initial password"
                                    type="password"
                                    autoComplete="new-password"
                                    minLength={8}
                                    maxLength={32}
                                    pattern="(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,32}"
                                    aria-describedby="initial-password-hint"
                                />
                                <p id="initial-password-hint" className="text-sm text-muted-foreground">
                                    Use 8 to 32 characters with uppercase, lowercase, and a number. The user verifies their email on first
                                    sign-in.
                                </p>
                                <RecordField
                                    name="confirmPassword"
                                    label="Confirm initial password"
                                    type="password"
                                    autoComplete="new-password"
                                    maxLength={32}
                                />
                            </>
                        )}
                        <RecordSubmit busy={actions.busy} />
                    </form>
                )}
            />
        </>
    )
}
