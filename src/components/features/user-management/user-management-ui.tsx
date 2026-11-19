import { Ban, CheckCircle2, Eye, ImageIcon, Plus, Shield, Trash2, UserPlus, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { StatusConfirm, TrashConfirm } from '@/components/shared/dialogs'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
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
        ],
        [],
    )

    const columns: DataTableColumn<User>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'USER',
                render: (user) => (
                    <div className="flex items-center gap-3.5">
                        <Avatar className="size-9 border border-border/40 shrink-0 shadow-xs ring-1 ring-background">
                            {user.image ? <AvatarImage src={user.image} alt={user.name} className="object-cover" /> : null}
                            <AvatarFallback className="bg-muted text-muted-foreground flex items-center justify-center">
                                <ImageIcon className="size-4 text-muted-foreground/60" />
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-foreground text-sm tracking-tight truncate">{user.name}</span>
                            <span className="text-xs text-muted-foreground select-all truncate mt-0.5">{user.email}</span>
                        </div>
                    </div>
                ),
            },
            {
                key: 'joinDate',
                header: 'Join Date',
                render: (user) => (
                    <span className="tabular-nums font-mono text-xs text-muted-foreground">{user.joinDate || '2024-01-15'}</span>
                ),
            },
            {
                key: 'status',
                header: 'Status',
                render: (user) => (
                    <Badge
                        variant="outline"
                        className={
                            user.status === 'Active'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                        }
                    >
                        <span
                            className={`size-1.5 rounded-full ${user.status === 'Active' ? 'bg-success animate-pulse' : 'bg-destructive'}`}
                            aria-hidden="true"
                        />
                        {user.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'Action',
                enableSorting: false,
                render: (user) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary-hover hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => setViewingUser(user)}
                                        aria-label={`View details for ${user.name}`}
                                    >
                                        <Eye className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">View details</TooltipContent>
                            </Tooltip>

                            <StatusConfirm
                                name={user.name}
                                currentStatus={user.status}
                                newStatus={user.status === 'Active' ? 'Suspended' : 'Active'}
                                onConfirm={() => onToggleStatus(user.id)}
                            >
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            aria-label={user.status === 'Active' ? `Suspend ${user.name}` : `Activate ${user.name}`}
                                        >
                                            <Ban className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">
                                        {user.status === 'Active' ? 'Suspend user' : 'Activate user'}
                                    </TooltipContent>
                                </Tooltip>
                            </StatusConfirm>

                            <TrashConfirm name={user.name} onConfirm={() => onDeleteUser(user.id)}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            aria-label={`Delete ${user.name}`}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Delete user</TooltipContent>
                                </Tooltip>
                            </TrashConfirm>
                        </div>
                    </TooltipProvider>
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
        toast.success(`User ${newName.trim()} registered successfully`)
    }

    return (
        <div className="flex w-full max-w-full flex-col gap-6 overflow-hidden">
            {/* Toolbar: Filter on left, Search & Action on right */}
            <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between pt-1">
                <div>
                    {filterOptions.length > 0 && onFiltersChange && (
                        <FilterBuilder options={filterOptions} filters={filters} onFiltersChange={onFiltersChange} />
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <SearchInput
                        value={searchQuery}
                        onValueChange={onSearchChange}
                        placeholder="Search by name, email..."
                        className="h-9 w-full sm:w-72 rounded-lg border-border bg-card text-sm shadow-2xs"
                    />
                    {onAddUser && (
                        <Button
                            onClick={() => setIsAddOpen(true)}
                            className="h-9 gap-1.5 rounded-lg px-3.5 text-sm font-semibold shadow-xs hover:shadow-md cursor-pointer shrink-0 transition-all"
                        >
                            <Plus className="size-4" />
                            <span>Add New User</span>
                        </Button>
                    )}
                </div>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={users}
                total={totalUsers}
                page={page}
                limit={limit}
                noun="users"
                emptyIcon={<UsersRound className="size-6 text-muted-foreground" />}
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
                        <DialogTitle className="flex items-center gap-2 text-lg">
                            <Shield className="size-5 text-primary" />
                            User Details
                        </DialogTitle>
                        <DialogDescription>Customer account information, status, and verification.</DialogDescription>
                    </DialogHeader>
                    {viewingUser && (
                        <div className="grid gap-5 pt-2">
                            <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4">
                                <Avatar className="size-16 rounded-xl border border-border shadow-xs">
                                    <AvatarImage src={viewingUser.image} alt={viewingUser.name} className="object-cover" />
                                    <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">
                                        {viewingUser.name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="truncate text-lg font-bold text-foreground">{viewingUser.name}</h3>
                                        {viewingUser.verification === 'Verified' && (
                                            <CheckCircle2 className="size-4 text-success shrink-0" />
                                        )}
                                    </div>
                                    <p className="truncate text-sm text-muted-foreground select-all">{viewingUser.email}</p>
                                </div>
                            </div>
                            <dl className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Join Date</dt>
                                    <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                                        {viewingUser.joinDate || '2024-01-15'}
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Current Status
                                    </dt>
                                    <dd className="mt-1">
                                        <Badge
                                            variant="outline"
                                            className={
                                                viewingUser.status === 'Active'
                                                    ? 'border-success/20 bg-success/10 text-success'
                                                    : 'border-destructive/20 bg-destructive/10 text-destructive'
                                            }
                                        >
                                            {viewingUser.status}
                                        </Badge>
                                    </dd>
                                </div>
                                {viewingUser.phone && (
                                    <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Phone</dt>
                                        <dd className="mt-1 font-mono text-sm font-semibold text-foreground">{viewingUser.phone}</dd>
                                    </div>
                                )}
                                {viewingUser.orders !== undefined && (
                                    <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                        <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                            Total Orders
                                        </dt>
                                        <dd className="mt-1 font-mono text-sm font-semibold text-foreground">{viewingUser.orders}</dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    )}
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setViewingUser(null)}>
                            Close
                        </Button>
                        {viewingUser && (
                            <Button
                                variant={viewingUser.status === 'Active' ? 'destructive' : 'default'}
                                onClick={() => {
                                    onToggleStatus(viewingUser.id)
                                    setViewingUser({
                                        ...viewingUser,
                                        status: viewingUser.status === 'Active' ? 'Suspended' : 'Active',
                                    })
                                    toast.success(
                                        `User ${viewingUser.name} is now ${viewingUser.status === 'Active' ? 'Suspended' : 'Active'}`,
                                    )
                                }}
                            >
                                {viewingUser.status === 'Active' ? 'Suspend Account' : 'Activate Account'}
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add User Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <UserPlus className="size-5 text-primary" />
                            Add New User
                        </DialogTitle>
                        <DialogDescription>Register a new customer account on AZ Sports.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateUser} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="user-name">Full Name</Label>
                            <Input
                                id="user-name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. Sarah Johnson"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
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
                        <div className="space-y-1.5">
                            <Label htmlFor="user-status">Initial Status</Label>
                            <Select value={newStatus} onValueChange={(val) => setNewStatus(val as 'Active' | 'Suspended')}>
                                <SelectTrigger id="user-status" className="w-full">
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
