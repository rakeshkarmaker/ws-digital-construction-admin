import { Ban, Briefcase, Building2, CheckCircle2, Eye, ImageIcon, Plus, Sparkles, Trash2, UsersRound } from 'lucide-react'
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
import type { Provider } from '@/types/provider'
import { toast } from 'sonner'

export interface ProviderManagementUIProps {
    providers: Provider[]
    totalProviders: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters?: FilterState[]
    onFiltersChange?: (filters: FilterState[]) => void
    onResetSearch: () => void
    onToggleStatus: (id: number) => void
    onDeleteProvider: (id: number) => void
    onAddProvider?: (provider: Omit<Provider, 'id'>) => void
    onBulkDelete?: (ids: string[]) => void
    onBulkStatusChange?: (ids: string[], status: string) => void
    isLoading?: boolean
}

export function ProviderManagementUI({
    providers,
    totalProviders,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters = [],
    onFiltersChange,
    onResetSearch,
    onToggleStatus,
    onDeleteProvider,
    onAddProvider,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: ProviderManagementUIProps) {
    const [viewingProvider, setViewingProvider] = useState<Provider | null>(null)
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [newName, setNewName] = useState('')
    const [newBusiness, setNewBusiness] = useState('')
    const [newSubscription, setNewSubscription] = useState<'Free' | 'Premium'>('Premium')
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
                id: 'subscription',
                label: 'Subscription',
                icon: Sparkles,
                type: 'select',
                options: [
                    { label: 'Free', value: 'Free' },
                    { label: 'Premium', value: 'Premium' },
                ],
            },
        ],
        [],
    )

    const columns: DataTableColumn<Provider>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'PROVIDER',
                render: (provider) => (
                    <div className="flex items-center gap-3.5">
                        <Avatar className="size-9 border border-border/40 shrink-0 shadow-xs ring-1 ring-background">
                            {provider.image ? <AvatarImage src={provider.image} alt={provider.name} className="object-cover" /> : null}
                            <AvatarFallback className="bg-muted text-muted-foreground flex items-center justify-center">
                                <ImageIcon className="size-4 text-muted-foreground/60" />
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col min-w-0">
                            <span className="font-semibold text-foreground text-sm tracking-tight truncate">{provider.name}</span>
                            <span className="text-xs text-muted-foreground select-all truncate mt-0.5">
                                {provider.email || provider.businessName}
                            </span>
                        </div>
                    </div>
                ),
            },
            {
                key: 'businessName',
                header: 'Business Name',
                render: (provider) => (
                    <div className="flex items-center gap-2.5">
                        <Building2 className="size-3.5 text-muted-foreground shrink-0" />
                        <span className="font-medium text-foreground text-sm">{provider.businessName}</span>
                    </div>
                ),
            },
            {
                key: 'joinDate',
                header: 'Join Date',
                render: (provider) => <span className="tabular-nums font-mono text-xs text-muted-foreground">{provider.joinDate}</span>,
            },
            {
                key: 'subscription',
                header: 'Subscription',
                render: (provider) =>
                    provider.subscription === 'Premium' ? (
                        <Badge
                            variant="outline"
                            className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-semibold rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                        >
                            <Sparkles className="size-3 text-amber-500" />
                            Premium
                        </Badge>
                    ) : (
                        <Badge
                            variant="outline"
                            className="inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground border-border/80"
                        >
                            Free
                        </Badge>
                    ),
            },
            {
                key: 'status',
                header: 'Status',
                render: (provider) => (
                    <Badge
                        variant="outline"
                        className={
                            provider.status === 'Active'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                        }
                    >
                        <span
                            className={`size-1.5 rounded-full ${
                                provider.status === 'Active' ? 'bg-success animate-pulse' : 'bg-destructive'
                            }`}
                            aria-hidden="true"
                        />
                        {provider.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'Action',
                enableSorting: false,
                render: (provider) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-secondary text-secondary-foreground hover:bg-secondary-hover hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => setViewingProvider(provider)}
                                        aria-label={`View ${provider.businessName}`}
                                    >
                                        <Eye className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">View business profile</TooltipContent>
                            </Tooltip>

                            <StatusConfirm
                                name={provider.name}
                                currentStatus={provider.status}
                                newStatus={provider.status === 'Active' ? 'Suspended' : 'Active'}
                                onConfirm={() => onToggleStatus(provider.id)}
                            >
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            aria-label={
                                                provider.status === 'Active' ? `Suspend ${provider.name}` : `Activate ${provider.name}`
                                            }
                                        >
                                            <Ban className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">
                                        {provider.status === 'Active' ? 'Suspend provider' : 'Activate provider'}
                                    </TooltipContent>
                                </Tooltip>
                            </StatusConfirm>

                            <TrashConfirm name={provider.businessName} onConfirm={() => onDeleteProvider(provider.id)}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            aria-label={`Delete ${provider.businessName}`}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Delete provider</TooltipContent>
                                </Tooltip>
                            </TrashConfirm>
                        </div>
                    </TooltipProvider>
                ),
            },
        ],
        [onDeleteProvider, onToggleStatus],
    )

    const handleCreateProvider = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newName.trim() || !newBusiness.trim()) {
            toast.error('Please enter both name and business name')
            return
        }

        onAddProvider?.({
            name: newName.trim(),
            businessName: newBusiness.trim(),
            joinDate: new Date().toISOString().split('T')[0],
            subscription: newSubscription,
            status: newStatus,
            image: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(newName.trim())}`,
            email: `${newName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
            phone: '+44 7700 900299',
        })

        setNewName('')
        setNewBusiness('')
        setNewSubscription('Premium')
        setNewStatus('Active')
        setIsAddOpen(false)
        toast.success(`Provider ${newBusiness.trim()} registered successfully`)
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
                        placeholder="Search provider or business..."
                        className="h-9 w-full sm:w-72 rounded-lg border-border bg-card text-sm shadow-2xs"
                    />
                    {onAddProvider && (
                        <Button
                            onClick={() => setIsAddOpen(true)}
                            className="h-9 gap-1.5 rounded-lg px-3.5 text-sm font-semibold shadow-xs hover:shadow-md cursor-pointer shrink-0 transition-all"
                        >
                            <Plus className="size-4" />
                            <span>Add New Provider</span>
                        </Button>
                    )}
                </div>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={providers}
                total={totalProviders}
                page={page}
                limit={limit}
                noun="providers"
                emptyIcon={<Briefcase className="size-6 text-muted-foreground" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                onBulkDelete={
                    onBulkDelete
                        ? (ids) => {
                              onBulkDelete(ids)
                              toast.success(`Deleted ${ids.length} provider${ids.length > 1 ? 's' : ''}`)
                          }
                        : undefined
                }
                onBulkStatusChange={
                    onBulkStatusChange
                        ? (ids, status) => {
                              onBulkStatusChange(ids, status)
                              toast.success(`Updated status for ${ids.length} provider${ids.length > 1 ? 's' : ''} to ${status}`)
                          }
                        : undefined
                }
                bulkStatusOptions={[
                    { label: 'Active', value: 'Active' },
                    { label: 'Suspended', value: 'Suspended' },
                ]}
            />

            {/* View Provider Details Modal */}
            <Dialog open={viewingProvider !== null} onOpenChange={(open) => !open && setViewingProvider(null)}>
                <DialogContent className="sm:max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-lg">
                            <Briefcase className="size-5 text-primary" />
                            Provider Profile
                        </DialogTitle>
                        <DialogDescription>Business information and profile for this service provider.</DialogDescription>
                    </DialogHeader>
                    {viewingProvider && (
                        <div className="grid gap-5 pt-2">
                            <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 p-4">
                                <Avatar className="size-16 rounded-xl border border-border shadow-xs">
                                    <AvatarImage src={viewingProvider.image} alt={viewingProvider.name} className="object-cover" />
                                    <AvatarFallback className="text-sm font-bold bg-primary/10 text-primary">
                                        {viewingProvider.name.slice(0, 2).toUpperCase()}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <h3 className="truncate text-lg font-bold text-foreground">{viewingProvider.businessName}</h3>
                                        <CheckCircle2 className="size-4 text-primary shrink-0" />
                                    </div>
                                    <p className="truncate text-sm text-muted-foreground">Owner: {viewingProvider.name}</p>
                                </div>
                            </div>
                            <dl className="grid grid-cols-2 gap-3">
                                <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Join Date</dt>
                                    <dd className="mt-1 font-mono text-sm font-semibold text-foreground">{viewingProvider.joinDate}</dd>
                                </div>
                                <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                        Subscription
                                    </dt>
                                    <dd className="mt-1">
                                        {viewingProvider.subscription === 'Premium' ? (
                                            <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30 gap-1 px-2.5 py-0.5">
                                                <Sparkles className="size-3 text-amber-500" /> Premium
                                            </Badge>
                                        ) : (
                                            <Badge variant="outline">Free</Badge>
                                        )}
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
                                                viewingProvider.status === 'Active'
                                                    ? 'border-success/20 bg-success/10 text-success'
                                                    : 'border-destructive/20 bg-destructive/10 text-destructive'
                                            }
                                        >
                                            {viewingProvider.status}
                                        </Badge>
                                    </dd>
                                </div>
                                <div className="rounded-xl border border-border/80 bg-card p-3.5 shadow-xs">
                                    <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Email</dt>
                                    <dd className="mt-1 truncate font-mono text-xs font-semibold text-foreground select-all">
                                        {viewingProvider.email || 'N/A'}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    )}
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="outline" onClick={() => setViewingProvider(null)}>
                            Close
                        </Button>
                        {viewingProvider && (
                            <Button
                                variant={viewingProvider.status === 'Active' ? 'destructive' : 'default'}
                                onClick={() => {
                                    onToggleStatus(viewingProvider.id)
                                    setViewingProvider({
                                        ...viewingProvider,
                                        status: viewingProvider.status === 'Active' ? 'Suspended' : 'Active',
                                    })
                                    toast.success(
                                        `Provider ${viewingProvider.businessName} is now ${
                                            viewingProvider.status === 'Active' ? 'Suspended' : 'Active'
                                        }`,
                                    )
                                }}
                            >
                                {viewingProvider.status === 'Active' ? 'Suspend Provider' : 'Activate Provider'}
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Add Provider Modal */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Briefcase className="size-5 text-primary" />
                            Register New Provider
                        </DialogTitle>
                        <DialogDescription>Register a new service provider account and business profile.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateProvider} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="provider-name">Contact / Owner Name</Label>
                            <Input
                                id="provider-name"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                placeholder="e.g. Wade Warren"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="provider-business">Business Name</Label>
                            <Input
                                id="provider-business"
                                value={newBusiness}
                                onChange={(e) => setNewBusiness(e.target.value)}
                                placeholder="e.g. Smith Plumbing Services"
                                required
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                                <Label htmlFor="provider-sub">Subscription Tier</Label>
                                <Select value={newSubscription} onValueChange={(val) => setNewSubscription(val as 'Free' | 'Premium')}>
                                    <SelectTrigger id="provider-sub" className="w-full">
                                        <SelectValue placeholder="Select tier" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Free">Free Tier</SelectItem>
                                        <SelectItem value="Premium">Premium Tier</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="provider-status">Initial Status</Label>
                                <Select value={newStatus} onValueChange={(val) => setNewStatus(val as 'Active' | 'Suspended')}>
                                    <SelectTrigger id="provider-status" className="w-full">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Active">Active</SelectItem>
                                        <SelectItem value="Suspended">Suspended</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter className="pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Register Provider</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
