import { Ban, Calendar, Eye, Trash2, UsersRound } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { StatusConfirm, TrashConfirm } from '@/components/shared/dialogs'
import { PageHeader } from '@/components/shared/overview'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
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
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: ProviderManagementUIProps) {
    const [viewingProvider, setViewingProvider] = useState<Provider | null>(null)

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
                icon: UsersRound,
                type: 'select',
                options: [
                    { label: 'Free', value: 'Free' },
                    { label: 'Premium', value: 'Premium' },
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

    const columns: DataTableColumn<Provider>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'Name',
                render: (provider) => <span className="font-semibold text-foreground">{provider.name}</span>,
            },
            {
                key: 'image',
                header: 'Image',
                enableSorting: false,
                render: (provider) => (
                    <div className="size-10 shrink-0 overflow-hidden rounded-full bg-muted ring-2 ring-background">
                        <img src={provider.image} alt={provider.name} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'businessName',
                header: 'Business Name',
                render: (provider) => <span className="font-medium text-foreground">{provider.businessName}</span>,
            },
            {
                key: 'joinDate',
                header: 'Join Date',
                render: (provider) => <span className="text-muted-foreground">{provider.joinDate}</span>,
            },
            {
                key: 'subscription',
                header: 'Subscription',
                render: (provider) => <span className="font-medium text-foreground">{provider.subscription}</span>,
            },
            {
                key: 'status',
                header: 'Status',
                render: (provider) => (
                    <Badge
                        variant="outline"
                        className={
                            provider.status === 'Active'
                                ? 'h-7 border-transparent bg-muted px-3 text-xs font-medium text-foreground'
                                : 'h-7 border-transparent bg-destructive/10 px-3 text-xs font-medium text-destructive'
                        }
                    >
                        {provider.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'Action',
                enableSorting: false,
                render: (provider) => (
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="rounded-full bg-card-blue/50 text-card-blue-foreground hover:bg-card-blue/80 cursor-pointer"
                            onClick={() => setViewingProvider(provider)}
                            aria-label={`View ${provider.name}`}
                        >
                            <Eye className="size-4" />
                        </Button>
                        <StatusConfirm
                            name={provider.name}
                            currentStatus={provider.status}
                            newStatus={provider.status === 'Active' ? 'Suspended' : 'Active'}
                            onConfirm={() => onToggleStatus(provider.id)}
                        >
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer"
                                aria-label={provider.status === 'Active' ? `Suspend ${provider.name}` : `Activate ${provider.name}`}
                            >
                                <Ban className="size-4" />
                            </Button>
                        </StatusConfirm>
                        <TrashConfirm name={provider.name} onConfirm={() => onDeleteProvider(provider.id)}>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                className="rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 cursor-pointer"
                                aria-label={`Delete ${provider.name}`}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </TrashConfirm>
                    </div>
                ),
            },
        ],
        [onDeleteProvider, onToggleStatus],
    )

    return (
        <div className="flex w-full max-w-full flex-col gap-6 overflow-hidden">
            <PageHeader title="Provider Management" description="Manage all registered users and their activities." />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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

            <DataTable
                loading={isLoading}
                columns={columns}
                data={providers}
                total={totalProviders}
                page={page}
                limit={limit}
                noun="providers"
                emptyIcon={<UsersRound className="size-6" />}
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
                        <DialogTitle>Provider Details</DialogTitle>
                        <DialogDescription>Business information and profile for this service provider.</DialogDescription>
                    </DialogHeader>
                    {viewingProvider && (
                        <div className="grid gap-5 pt-2">
                            <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/40 p-4">
                                <div className="size-16 overflow-hidden rounded-full bg-muted">
                                    <img src={viewingProvider.image} alt={viewingProvider.name} className="size-full object-cover" />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="truncate text-lg font-semibold text-foreground">{viewingProvider.name}</h3>
                                    <p className="truncate text-sm text-muted-foreground">{viewingProvider.businessName}</p>
                                </div>
                            </div>
                            <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Join Date</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingProvider.joinDate}</dd>
                                </div>
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Subscription</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingProvider.subscription}</dd>
                                </div>
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Status</dt>
                                    <dd className="mt-1 font-semibold text-foreground">{viewingProvider.status}</dd>
                                </div>
                                <div className="rounded-xl border border-border p-4">
                                    <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</dt>
                                    <dd className="mt-1 truncate font-semibold text-foreground">{viewingProvider.email || 'N/A'}</dd>
                                </div>
                            </dl>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    )
}
