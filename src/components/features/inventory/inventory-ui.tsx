import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { SearchInput, FilterBuilder } from '@/components/shared/searching'
import type { FilterState, FilterOption } from '@/components/shared/searching'
import { Download, Box, Activity, Tag } from 'lucide-react'
import { useMemo, useCallback } from 'react'
import type { Inventory } from '@/types/inventory'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export interface InventoryUIProps {
    inventory: Inventory[]
    totalInventory: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    onResetSearch: () => void
    onRestock: (id: number) => void
    onExport: () => void
    isLoading?: boolean
}

export function InventoryUI({
    inventory,
    totalInventory,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onResetSearch,
    onRestock,
    onExport,
    isLoading = false,
}: InventoryUIProps) {
    const filterOptions: FilterOption[] = useMemo(
        () => [
            {
                id: 'status',
                label: 'Stock',
                icon: Activity,
                type: 'select',
                options: [
                    { label: 'In stock', value: 'In stock' },
                    { label: 'Low Stock', value: 'Low Stock' },
                ],
            },
            {
                id: 'category',
                label: 'Categories',
                icon: Tag,
                type: 'select',
                options: [
                    { label: 'Men', value: 'Men' },
                    { label: 'Women', value: 'Women' },
                    { label: 'Kids', value: 'Kids' },
                ],
            },
        ],
        [],
    )

    const handleRestock = useCallback(
        (item: Inventory) => {
            onRestock(item.id)
            toast.success(`Restock initiated for ${item.name}`)
        },
        [onRestock],
    )

    const columns: DataTableColumn<Inventory>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'NAME',
                render: (i) => <span className="text-foreground font-medium">{i.name}</span>,
            },
            {
                key: 'sku',
                header: 'SKU',
                render: (i) => <span className="text-muted-foreground font-medium">{i.sku}</span>,
            },
            {
                key: 'image',
                header: 'IMAGE',
                render: (i) => (
                    <div className="size-10 rounded-lg overflow-hidden shrink-0 bg-muted">
                        <img src={i.image} alt={i.name} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'category',
                header: 'CATEGORY',
                render: (i) => <span className="text-muted-foreground font-medium">{i.category}</span>,
            },
            {
                key: 'unitPrice',
                header: 'UNIT PRICE',
                render: (i) => <span className="text-muted-foreground font-medium">${i.unitPrice}</span>,
            },
            {
                key: 'availableStock',
                header: 'AVAILABLE STOCK',
                render: (i) => <span className="text-muted-foreground font-medium">{i.availableStock}</span>,
            },
            {
                key: 'processing',
                header: 'PROCESSING',
                render: (i) => <span className="text-muted-foreground font-medium">{i.processing}</span>,
            },
            {
                key: 'shipped',
                header: 'SHIPPED',
                render: (i) => <span className="text-muted-foreground font-medium">{i.shipped}</span>,
            },
            {
                key: 'totalStock',
                header: 'TOTAL STOCK',
                render: (i) => <span className="text-muted-foreground font-medium">{i.totalStock}</span>,
            },
            {
                key: 'status',
                header: 'STATUS',
                render: (i) => (
                    <span
                        className={
                            i.status === 'In stock' ? 'text-success font-semibold text-sm' : 'text-destructive font-semibold text-sm'
                        }
                    >
                        {i.status}
                    </span>
                ),
            },
            {
                key: 'action',
                header: 'ACTION',
                render: (i) => (
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRestock(i)}
                        className="text-success border-success/30 hover:bg-success/10 hover:text-success"
                    >
                        Restock
                    </Button>
                ),
            },
        ],
        [],
    )

    return (
        <div className="flex flex-col gap-6 w-full max-w-full overflow-hidden">
            {/* Header & Toolbar */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex items-center flex-wrap gap-3">
                    <SearchInput
                        value={searchQuery}
                        onValueChange={onSearchChange}
                        placeholder="Search"
                        className="w-full sm:w-62.5 bg-card rounded-full h-10 shadow-sm border-border"
                    />
                    <FilterBuilder options={filterOptions} filters={filters} onFiltersChange={onFiltersChange} />
                </div>
                <Button onClick={onExport} variant="outline" className="gap-2">
                    <Download className="size-4" />
                    Export
                </Button>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={inventory}
                total={totalInventory}
                page={page}
                limit={limit}
                noun="inventory items"
                emptyIcon={<Box className="h-6 w-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
            />
        </div>
    )
}
