import { Ban, Calendar, Eye, ShoppingBag, Trash2, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { StatusConfirm, TrashConfirm } from '@/components/shared/dialogs'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { User } from '@/types/user'
import { toast } from 'sonner'

export interface UserManagementUIProps {
    users: User[]
    totalUsers: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    onResetSearch: () => void
    onToggleStatus: (id: number) => void
    onDeleteUser: (id: number) => void
    onBulkDelete?: (ids: string[]) => void
    onBulkStatusChange?: (ids: string[], status: string) => void
    isLoading?: boolean
}

export function UserManagementUI({
    users,
    totalUsers,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onResetSearch,
    onToggleStatus,
    onDeleteUser,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: UserManagementUIProps) {
    const [viewingUser, setViewingUser] = useState<User | null>(null)

    const filterOptions: FilterOption[] = useMemo(
        () => [
            {
                id: 'status',
                label: 'Status',
                icon: UsersRound,
                type: 'select',
                options: [
                    { label: 'Active', value: 'Active' },
                    { label: 'Suspended', value: 'Suspended' },
                ],
            },
            {
                id: 'joinDate',
                label: 'Join Date',
                icon: Calendar,
                type: 'date',
            },
        ],
        [],
    )

    const columns: DataTableColumn<User>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'Name',
                render: (user) => <span className="font-semibold text-foreground">{user.name}</span>,
            },
            {
                key: 'image',
                header: 'Image',
                enableSorting: false,
                render: (user) => (
                    <div className="size-11 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-background">
                        <img src={user.image} alt={user.name} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'email',
                header: 'Email',
                render: (user) => <span className="font-medium text-muted-foreground">{user.email}</span>,
            },
            {
                key: 'phone',
                header: 'Phone Number',
                render: (user) => <span className="font-medium text-muted-foreground">{user.phone}</span>,
            },
            {
                key: 'orders',
                header: 'Orders',
                render: (user) => <span className="font-semibold tabular-nums text-foreground">{user.orders}</span>,
            },
            {
                key: 'status',
                header: 'Status',
                render: (user) => (
                    <Badge
                        variant="outline"
                        className={
                            user.status === 'Active'
                                ? 'h-8 border-info/20 bg-card-blue px-3 text-sm text-card-blue-foreground'
                                : 'h-8 border-destructive/20 bg-destructive/10 px-3 text-sm text-destructive'
                        }
                    >
                        {user.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'Action',
                enableSorting: false,
                render: (user) => (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full bg-card-blue text-card-blue-foreground hover:bg-card-blue/80"
                            onClick={() => setViewingUser(user)}
                            aria-label={`View ${user.name}`}
                        >
                            <Eye className="size-4" />
                        </Button>
                        <StatusConfirm
                            name={user.name}
                            currentStatus={user.status}
                            newStatus={user.status === 'Active' ? 'Suspended' : 'Active'}
                            onConfirm={() => onToggleStatus(user.id)}
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20"
                                aria-label={user.status === 'Active' ? `Suspend ${user.name}` : `Activate ${user.name}`}
                            >
                                <Ban className="size-4" />
                            </Button>
                        </StatusConfirm>
                        <TrashConfirm name={user.name} onConfirm={() => onDeleteUser(user.id)}>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20"
                                aria-label={`Delete ${user.name}`}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </TrashConfirm>
                    </div>
                ),
            },
        ],
        [onDeleteUser, onToggleStatus],
    )

    return (
        <div className="flex w-full max-w-full flex-col gap-5 overflow-hidden">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SearchInput
                    value={searchQuery}
                    onValueChange={onSearchChange}
                    placeholder="Search users..."
                    className="h-10 w-full rounded-full border-border bg-card shadow-sm sm:w-72"
                />
                <FilterBuilder options={filterOptions} filters={filters} onFiltersChange={onFiltersChange} />
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={users}
                total={totalUsers}
                page={page}
                limit={limit}
                noun="users"
                emptyIcon={<UsersRound className="size-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                onBulkDelete={
                    onBulkDelete
                        ? (ids) => {
                              onBulkDelete(ids)
                              toast.success(`Deleted ${ids.length} user${ids.length > 1 ? 's' : ''}`)
                          }
                        : undefined
                }
                onBulkStatusChange={
                    onBulkStatusChange
                        ? (ids, status) => {
                              onBulkStatusChange(ids, status)
                              toast.success(`Updated status for ${ids.length} user${ids.length > 1 ? 's' : ''} to ${status}`)
                          }
                        : undefined
                }
                bulkStatusOptions={[
                    { label: 'Active', value: 'Active' },
                    { label: 'Suspended', value: 'Suspended' },
                ]}
            />

            <Dialog open={viewingUser !== null} onOpenChange={(open) => !open && setViewingUser(null)}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                        <DialogDescription>Account and order information for this customer.</DialogDescription>
                    </DialogHeader>
                    {viewingUser && (
                        <div className="grid gap-5 pt-2">
                            <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/40 p-4">
                                <div className="size-16 overflow-hidden rounded-full bg-muted">
                                    <img src={viewingUser.image} alt={viewingUser.name} className="size-full object-cover" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-lg font-semibold text-foreground">{viewingUser.name}</h3>
                                    <p className="truncate text-sm text-muted-foreground">{viewingUser.email}</p>
                                </div>
                            </div>
                            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Phone Number</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingUser.phone}</dd>
                                </div>
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                                        <ShoppingBag className="size-3.5" /> Orders
                                    </dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingUser.orders}</dd>
                                </div>
                            </dl>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
