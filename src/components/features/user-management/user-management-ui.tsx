import { Ban, Calendar, Eye, Plus, Trash2, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { StatusConfirm, TrashConfirm } from '@/components/shared/dialogs'
import { PageHeader } from '@/components/shared/overview'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { User } from '@/types/user'
import { toast } from 'sonner'

export interface UserManagementUIProps {
    users: User[]
    totalUsers: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters?: FilterState[]
    onFiltersChange?: (filters: FilterState[]) => void
    onResetSearch: () => void
    onToggleStatus: (id: number) => void
    onDeleteUser: (id: number) => void
    onAddUser?: (user: Omit<User, 'id'>) => void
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
    filters = [],
    onFiltersChange,
    onResetSearch,
    onToggleStatus,
    onDeleteUser,
    onAddUser,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: UserManagementUIProps) {
    const [viewingUser, setViewingUser] = useState<User | null>(null)
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [newName, setNewName] = useState('')
    const [newEmail, setNewEmail] = useState('')
    const [newStatus, setNewStatus] = useState<'Active' | 'Suspended'>('Active')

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
                    <div className="size-10 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-background">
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
                key: 'joinDate',
                header: 'Join Date',
                render: (user) => <span className="text-muted-foreground">{user.joinDate}</span>,
            },
            {
                key: 'status',
                header: 'Status',
                render: (user) => (
                    <Badge
                        variant="outline"
                        className={
                            user.status === 'Active'
                                ? 'h-7 border-transparent bg-muted px-3 text-xs font-medium text-foreground'
                                : 'h-7 border-transparent bg-destructive/10 px-3 text-xs font-medium text-destructive'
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
                            className="rounded-full bg-card-blue/50 text-card-blue-foreground hover:bg-card-blue/80 cursor-pointer"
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
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer"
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
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer"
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

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName.trim() || !newEmail.trim()) {
            toast.error('Please fill in both name and email')
            return
        }

        onAddUser?.({
            name: newName.trim(),
            email: newEmail.trim(),
            joinDate: new Date().toISOString().split('T')[0],
            status: newStatus,
            image: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(newName.trim())}`,
            role: 'User',
            verification: 'Verified',
        })

        setNewName('')
        setNewEmail('')
        setNewStatus('Active')
        setIsAddOpen(false)
        toast.success('User added successfully')
    }

    return (
        <div className="flex w-full max-w-full flex-col gap-6 overflow-hidden">
            <PageHeader title="User Management" description="Manage all registered users and their activities." />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-1 items-center gap-3">
                    <SearchInput
                        value={searchQuery}
                        onValueChange={onSearchChange}
                        placeholder="Search"
                        className="h-10 w-full rounded-md border-border bg-card shadow-xs sm:w-72"
                    />
                    {filterOptions.length > 0 && onFiltersChange && (
                        <FilterBuilder options={filterOptions} filters={filters} onFiltersChange={onFiltersChange} />
                    )}
                </div>

                <Button onClick={() => setIsAddOpen(true)} className="gap-2 cursor-pointer">
                    <Plus className="size-4" />
                    Add New User
                </Button>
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

            {/* View User Modal */}
            <Dialog open={viewingUser !== null} onOpenChange={(open) => !open && setViewingUser(null)}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle>User Details</DialogTitle>
                        <DialogDescription>Account information and details for this user.</DialogDescription>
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
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Join Date</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingUser.joinDate}</dd>
                                </div>
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingUser.status}</dd>
                                </div>
                            </dl>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Add User Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New User</DialogTitle>
                        <DialogDescription>Enter user information to register a new user.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="user-name">Full Name</Label>
                            <Input
                                id="user-name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. Sarah Johnson"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-email">Email Address</Label>
                            <Input
                                id="user-email"
                                type="email"
                                value={newEmail}
                                onChange={(e) => setNewEmail(e.target.value)}
                                placeholder="e.g. sarahj@gmail.com"
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="user-status">Initial Status</Label>
                            <Select value={newStatus} onValueChange={(val) => setNewStatus(val as 'Active' | 'Suspended')}>
                                <SelectTrigger id="user-status">
                                    <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Active">Active</SelectItem>
                                    <SelectItem value="Suspended">Suspended</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <DialogFooter className="pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Create User</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
