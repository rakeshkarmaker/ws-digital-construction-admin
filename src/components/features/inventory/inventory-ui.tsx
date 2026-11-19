import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { SearchInput, FilterBuilder } from '@/components/shared/searching'
import type { FilterState, FilterOption } from '@/components/shared/searching'
import { Download, Box, Activity, Tag, Eye, Pencil, RotateCw, Trash2 } from 'lucide-react'
import { useMemo, useCallback, useState } from 'react'
import type { Inventory, InventoryStatus } from '@/types/inventory'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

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
    onDelete?: (id: number) => void
    onEdit?: (item: Inventory) => void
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
    onDelete,
    onEdit,
    onExport,
    isLoading = false,
}: InventoryUIProps) {
    const [viewingItem, setViewingItem] = useState<Inventory | null>(null)
    const [editingItem, setEditingItem] = useState<Inventory | null>(null)
    const [deletingItem, setDeletingItem] = useState<Inventory | null>(null)
    const [selectedCount, setSelectedCount] = useState(0)

    const isSelectionActive = selectedCount > 0

    // Form state for editing
    const [editUnitPrice, setEditUnitPrice] = useState<string>('')
    const [editAvailableStock, setEditAvailableStock] = useState<string>('')
    const [editStatus, setEditStatus] = useState<InventoryStatus>('In stock')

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

    const openEdit = useCallback((item: Inventory) => {
        setEditingItem(item)
        setEditUnitPrice(String(item.unitPrice))
        setEditAvailableStock(String(item.availableStock))
        setEditStatus(item.status)
    }, [])

    const handleSaveEdit = useCallback(() => {
        if (!editingItem) return
        const parsedPrice = parseFloat(editUnitPrice)
        const parsedStock = parseInt(editAvailableStock, 10)
        const updated: Inventory = {
            ...editingItem,
            unitPrice: Number.isNaN(parsedPrice) ? editingItem.unitPrice : parsedPrice,
            availableStock: Number.isNaN(parsedStock) ? editingItem.availableStock : parsedStock,
            status: editStatus,
        }
        if (onEdit) {
            onEdit(updated)
        } else {
            toast.success(`Updated ${updated.name}`)
        }
        setEditingItem(null)
    }, [editingItem, editUnitPrice, editAvailableStock, editStatus, onEdit])

    const confirmDelete = useCallback(() => {
        if (!deletingItem) return
        if (onDelete) {
            onDelete(deletingItem.id)
        } else {
            toast.success(`Deleted ${deletingItem.name}`)
        }
        setDeletingItem(null)
    }, [deletingItem, onDelete])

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
                    <Badge
                        variant="outline"
                        className={
                            i.status === 'In stock'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                        }
                    >
                        <span
                            className={cn('size-1.5 rounded-full', i.status === 'In stock' ? 'bg-success animate-pulse' : 'bg-destructive')}
                            aria-hidden="true"
                        />
                        {i.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'ACTION',
                render: (i) => {
                    return (
                        <TooltipProvider delayDuration={200}>
                            <div className="flex items-center gap-1.5 sm:gap-2">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-info/10 text-info hover:bg-info/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            onClick={() => setViewingItem(i)}
                                            aria-label={`View details for ${i.name}`}
                                        >
                                            <Eye className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">View details</TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            onClick={() => openEdit(i)}
                                            aria-label={`Edit ${i.name}`}
                                        >
                                            <Pencil className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Edit item</TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-success/10 text-success hover:bg-success/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            onClick={() => handleRestock(i)}
                                            aria-label={`Restock ${i.name}`}
                                        >
                                            <RotateCw className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Restock item</TooltipContent>
                                </Tooltip>

                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                            onClick={() => setDeletingItem(i)}
                                            aria-label={`Delete ${i.name}`}
                                        >
                                            <Trash2 className="size-3.5" />
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top">Delete item</TooltipContent>
                                </Tooltip>
                            </div>
                        </TooltipProvider>
                    )
                },
            },
        ],
        [handleRestock, openEdit],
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
                        disabled={isSelectionActive}
                    />
                    <FilterBuilder
                        options={filterOptions}
                        filters={filters}
                        onFiltersChange={onFiltersChange}
                        disabled={isSelectionActive}
                    />
                </div>
                <Button onClick={onExport} variant="outline" className="gap-2" disabled={isSelectionActive}>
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
                emptyIcon={<Box className="size-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                enableColumnReordering={true}
                onSelectionChange={(count) => setSelectedCount(count)}
                onBulkDelete={onDelete ? (ids) => ids.forEach((id) => onDelete(Number(id))) : undefined}
            />

            {/* View Details Dialog */}
            <Dialog open={Boolean(viewingItem)} onOpenChange={(open) => !open && setViewingItem(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Inventory Item Details</DialogTitle>
                        <DialogDescription>Full stock breakdown and item specifications.</DialogDescription>
                    </DialogHeader>
                    {viewingItem && (
                        <div className="flex flex-col gap-4 py-2">
                            <div className="flex items-center gap-4">
                                <div className="size-16 rounded-xl overflow-hidden shrink-0 bg-muted border border-border">
                                    <img src={viewingItem.image} alt={viewingItem.name} className="size-full object-cover" />
                                </div>
                                <div>
                                    <h4 className="font-semibold text-foreground text-base">{viewingItem.name}</h4>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span className="text-xs text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded">
                                            {viewingItem.sku}
                                        </span>
                                        <span className="text-xs bg-primary/10 text-primary font-medium px-2 py-0.5 rounded">
                                            {viewingItem.category}
                                        </span>
                                        <span
                                            className={cn(
                                                'text-xs font-semibold px-2 py-0.5 rounded',
                                                viewingItem.status === 'In stock'
                                                    ? 'bg-success/15 text-success'
                                                    : 'bg-destructive/15 text-destructive',
                                            )}
                                        >
                                            {viewingItem.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-muted/40 rounded-xl border border-border/60 text-center">
                                <div>
                                    <div className="text-[11px] text-muted-foreground font-medium uppercase">Unit Price</div>
                                    <div className="text-base font-bold text-foreground mt-0.5">${viewingItem.unitPrice}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-muted-foreground font-medium uppercase">Available</div>
                                    <div className="text-base font-bold text-foreground mt-0.5">{viewingItem.availableStock}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-muted-foreground font-medium uppercase">Processing</div>
                                    <div className="text-base font-bold text-foreground mt-0.5">{viewingItem.processing}</div>
                                </div>
                                <div>
                                    <div className="text-[11px] text-muted-foreground font-medium uppercase">Total Stock</div>
                                    <div className="text-base font-bold text-foreground mt-0.5">{viewingItem.totalStock}</div>
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setViewingItem(null)}>
                            Close
                        </Button>
                        {viewingItem && (
                            <Button
                                onClick={() => {
                                    handleRestock(viewingItem)
                                    setViewingItem(null)
                                }}
                                className="bg-success text-success-foreground hover:bg-success/90"
                            >
                                <RotateCw className="size-4 mr-1.5" />
                                Restock Now
                            </Button>
                        )}
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Item Dialog */}
            <Dialog open={Boolean(editingItem)} onOpenChange={(open) => !open && setEditingItem(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Inventory Item</DialogTitle>
                        <DialogDescription>Modify stock quantity, price, or availability status.</DialogDescription>
                    </DialogHeader>
                    {editingItem && (
                        <div className="flex flex-col gap-4 py-2">
                            <div>
                                <Label htmlFor="edit-name" className="text-xs">
                                    Item Name
                                </Label>
                                <Input id="edit-name" value={editingItem.name} disabled className="mt-1 bg-muted/50 cursor-not-allowed" />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <Label htmlFor="edit-price" className="text-xs">
                                        Unit Price ($)
                                    </Label>
                                    <Input
                                        id="edit-price"
                                        type="number"
                                        step="0.01"
                                        value={editUnitPrice}
                                        onChange={(e) => setEditUnitPrice(e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="edit-stock" className="text-xs">
                                        Available Stock
                                    </Label>
                                    <Input
                                        id="edit-stock"
                                        type="number"
                                        value={editAvailableStock}
                                        onChange={(e) => setEditAvailableStock(e.target.value)}
                                        className="mt-1"
                                    />
                                </div>
                            </div>

                            <div>
                                <Label htmlFor="edit-status" className="text-xs">
                                    Status
                                </Label>
                                <Select value={editStatus} onValueChange={(val) => setEditStatus(val as InventoryStatus)}>
                                    <SelectTrigger id="edit-status" className="mt-1 w-full">
                                        <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="In stock">In stock</SelectItem>
                                        <SelectItem value="Low Stock">Low Stock</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setEditingItem(null)}>
                            Cancel
                        </Button>
                        <Button onClick={handleSaveEdit}>Save Changes</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation Alert Dialog */}
            <AlertDialog open={Boolean(deletingItem)} onOpenChange={(open) => !open && setDeletingItem(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Inventory Item?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-semibold text-foreground">"{deletingItem?.name}"</span>?
                            This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={confirmDelete}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
