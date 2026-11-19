import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SearchInput, FilterBuilder } from '@/components/shared/searching'
import type { FilterState, FilterOption } from '@/components/shared/searching'
import { Eye, Pencil, Trash2, Percent, Plus, Activity } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'
import { useAppForm } from '@/components/shared/forms/form-context'
import type { DynamicPricing } from '@/types/dynamic-pricing'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export const dynamicPricingSchema = z.object({
    productName: z.string().min(1, 'Product name is required'),
    sku: z.string().min(1, 'SKU is required'),
    image: z.string(),
    dynamicName: z.string().min(1, 'Dynamic name is required'),
    startDate: z.string().min(1, 'Start date is required'),
    basePrice: z.number().min(0, 'Base price must be positive'),
    adjustment: z.number().min(0, 'Adjustment must be positive'),
    calculatedPrice: z.number().min(0, 'Calculated price must be positive'),
    status: z.enum(['Active', 'Inactive']),
})

export interface DynamicPricingUIProps {
    dynamicPricing: DynamicPricing[]
    totalDynamicPricing: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    onResetSearch: () => void
    onSaveDynamicPricing: (id: number | null, values: z.infer<typeof dynamicPricingSchema>) => void
    onDeleteDynamicPricing: (id: number) => void
    isLoading?: boolean
}

export function DynamicPricingUI({
    dynamicPricing,
    totalDynamicPricing,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onResetSearch,
    onSaveDynamicPricing,
    onDeleteDynamicPricing,
    isLoading = false,
}: DynamicPricingUIProps) {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [viewingItem, setViewingItem] = useState<DynamicPricing | null>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [editingItem, setEditingItem] = useState<DynamicPricing | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const filterOptions: FilterOption[] = useMemo(
        () => [
            {
                id: 'status',
                label: 'Status',
                icon: Activity,
                type: 'select',
                options: [
                    { label: 'Active', value: 'Active' },
                    { label: 'Inactive', value: 'Inactive' },
                ],
            },
        ],
        [],
    )

    const openView = (item: DynamicPricing) => {
        setViewingItem(item)
        setIsViewOpen(true)
    }

    const openEdit = (item: DynamicPricing) => {
        setEditingItem(item)
        setIsEditOpen(true)
    }

    const handleDelete = (item: DynamicPricing) => {
        if (confirm(`Are you sure you want to delete "${item.dynamicName}"?`)) {
            onDeleteDynamicPricing(item.id)
            toast.success('Dynamic pricing deleted successfully')
        }
    }

    const handleAddSubmit = (values: z.infer<typeof dynamicPricingSchema>) => {
        onSaveDynamicPricing(null, values)
        setIsAddOpen(false)
        toast.success('Dynamic pricing added successfully')
    }

    const handleEditSubmit = (values: z.infer<typeof dynamicPricingSchema>) => {
        if (editingItem) {
            onSaveDynamicPricing(editingItem.id, values)
            setIsEditOpen(false)
            setEditingItem(null)
            toast.success('Dynamic pricing updated successfully')
        }
    }

    const columns: DataTableColumn<DynamicPricing>[] = useMemo(
        () => [
            {
                key: 'productName',
                header: 'PRODUCT NAME',
                render: (d) => <span className="text-foreground font-medium">{d.productName}</span>,
            },
            {
                key: 'sku',
                header: 'SKU',
                render: (d) => <span className="text-muted-foreground font-medium">{d.sku}</span>,
            },
            {
                key: 'image',
                header: 'IMAGE',
                render: (d) => (
                    <div className="size-10 rounded-lg overflow-hidden shrink-0 bg-muted">
                        <img src={d.image} alt={d.productName} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'dynamicName',
                header: 'DYNAMIC NAME',
                render: (d) => <span className="text-muted-foreground font-medium">{d.dynamicName}</span>,
            },
            {
                key: 'startDate',
                header: 'START DATE',
                render: (d) => <span className="text-muted-foreground font-medium">{d.startDate}</span>,
            },
            {
                key: 'basePrice',
                header: 'BASE PRICE',
                render: (d) => <span className="text-muted-foreground font-medium">${d.basePrice}</span>,
            },
            {
                key: 'adjustment',
                header: 'ADJUSTMENT',
                render: (d) => <span className="text-muted-foreground font-medium">{d.adjustment}%</span>,
            },
            {
                key: 'calculatedPrice',
                header: 'CALCULATED PRICE',
                render: (d) => <span className="text-muted-foreground font-medium">${d.calculatedPrice}</span>,
            },
            {
                key: 'status',
                header: 'STATUS',
                render: (d) => (
                    <Badge
                        variant="outline"
                        className={
                            d.status === 'Active'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                        }
                    >
                        <span
                            className={cn('size-1.5 rounded-full', d.status === 'Active' ? 'bg-success animate-pulse' : 'bg-destructive')}
                            aria-hidden="true"
                        />
                        {d.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'ACTION',
                render: (d) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-info/10 text-info hover:bg-info/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => openView(d)}
                                        aria-label={`View dynamic pricing ${d.productName}`}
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
                                        onClick={() => openEdit(d)}
                                        aria-label={`Edit dynamic pricing ${d.productName}`}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Edit rule</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => handleDelete(d)}
                                        aria-label={`Delete dynamic pricing ${d.productName}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Delete rule</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                ),
            },
        ],
        [],
    )

    return (
        <div className="flex flex-col gap-6 w-full max-w-full overflow-hidden">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold text-foreground">Dynamic Pricing</h1>
                <p className="text-muted-foreground mt-1">
                    Automate demand surge rules, clearance markdowns, target margins, and volume tiers
                </p>
            </div>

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
                <Button onClick={() => setIsAddOpen(true)} className="gap-2 bg-destructive hover:bg-destructive/90">
                    <Plus className="size-4" />
                    Create Dynamic Price
                </Button>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={dynamicPricing}
                total={totalDynamicPricing}
                page={page}
                limit={limit}
                noun="dynamic pricing rules"
                emptyIcon={<Percent className="h-6 w-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
            />

            {/* Add Dynamic Pricing Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Add New Dynamic Pricing</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Enter the details of the new dynamic pricing rule.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        <DynamicPricingForm
                            defaultValues={{
                                productName: '',
                                sku: '',
                                image: '',
                                dynamicName: '',
                                startDate: '',
                                basePrice: 0,
                                adjustment: 0,
                                calculatedPrice: 0,
                                status: 'Active',
                            }}
                            onSubmit={handleAddSubmit}
                            submitLabel="Add Dynamic Pricing"
                        />
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Dynamic Pricing Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Dynamic Pricing Details</DialogTitle>
                    </DialogHeader>
                    {viewingItem && (
                        <div className="space-y-4 mt-2">
                            <div className="flex items-center gap-4">
                                <div className="size-20 rounded-lg overflow-hidden shrink-0 bg-muted">
                                    <img src={viewingItem.image} alt={viewingItem.productName} className="size-full object-cover" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-foreground">{viewingItem.productName}</h3>
                                    <p className="text-sm text-muted-foreground">SKU: {viewingItem.sku}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Dynamic Name</div>
                                    <div className="font-semibold text-base text-foreground">{viewingItem.dynamicName}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Start Date</div>
                                    <div className="font-semibold text-base text-foreground">{viewingItem.startDate}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Base Price</div>
                                    <div className="font-semibold text-base text-foreground">${viewingItem.basePrice}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Adjustment</div>
                                    <div className="font-semibold text-base text-foreground">{viewingItem.adjustment}%</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Calculated Price</div>
                                    <div className="font-semibold text-base text-foreground">${viewingItem.calculatedPrice}</div>
                                </div>
                            </div>
                            <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                <div className="text-sm text-muted-foreground mb-1">Status</div>
                                <span
                                    className={
                                        viewingItem.status === 'Active' ? 'text-success font-semibold' : 'text-destructive font-semibold'
                                    }
                                >
                                    {viewingItem.status}
                                </span>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Dynamic Pricing Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Edit Dynamic Pricing</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Modify details for {editingItem?.dynamicName}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        {editingItem && (
                            <DynamicPricingForm
                                key={editingItem.id}
                                defaultValues={{
                                    productName: editingItem.productName,
                                    sku: editingItem.sku,
                                    image: editingItem.image,
                                    dynamicName: editingItem.dynamicName,
                                    startDate: editingItem.startDate,
                                    basePrice: editingItem.basePrice,
                                    adjustment: editingItem.adjustment,
                                    calculatedPrice: editingItem.calculatedPrice,
                                    status: editingItem.status,
                                }}
                                onSubmit={handleEditSubmit}
                                submitLabel="Save Changes"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function DynamicPricingForm({
    defaultValues,
    onSubmit,
    submitLabel,
}: {
    defaultValues: {
        productName: string
        sku: string
        image: string
        dynamicName: string
        startDate: string
        basePrice: number
        adjustment: number
        calculatedPrice: number
        status: 'Active' | 'Inactive'
    }
    onSubmit: (values: z.infer<typeof dynamicPricingSchema>) => void
    submitLabel: string
}) {
    const form = useAppForm({
        defaultValues,
        validators: { onChange: dynamicPricingSchema },
        onSubmit: async ({ value }) => onSubmit(value),
    })

    return (
        <form
            onSubmit={(e) => {
                e.preventDefault()
                form.handleSubmit()
            }}
            className="space-y-4"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                    <form.AppField name="productName">
                        {(field) => <field.FormInput label="Product Name" placeholder="Enter product name" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="sku">{(field) => <field.FormInput label="SKU" placeholder="Enter SKU" />}</form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="dynamicName">
                        {(field) => <field.FormInput label="Dynamic Name" placeholder="Enter dynamic name" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="startDate">
                        {(field) => <field.FormInput type="date" label="Start Date" placeholder="Select start date" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="basePrice">
                        {(field) => <field.FormInput type="number" label="Base Price" placeholder="Enter base price" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="adjustment">
                        {(field) => <field.FormInput type="number" label="Adjustment (%)" placeholder="Enter adjustment percentage" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="calculatedPrice">
                        {(field) => <field.FormInput type="number" label="Calculated Price" placeholder="Enter calculated price" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="status">
                        {(field) => (
                            <field.FormSelect
                                label="Status"
                                placeholder="Select status"
                                options={[
                                    { label: 'Active', value: 'Active' },
                                    { label: 'Inactive', value: 'Inactive' },
                                ]}
                            />
                        )}
                    </form.AppField>
                </div>

                <div className="md:col-span-2">
                    <form.AppField name="image">{(field) => <field.FormImage label="Image" folder="dynamic-pricing" />}</form.AppField>
                </div>
            </div>

            <form.AppForm>
                <form.FormSubmit label={submitLabel} className="w-full mt-4" />
            </form.AppForm>
        </form>
    )
}
