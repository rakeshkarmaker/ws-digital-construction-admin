import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SearchInput, FilterBuilder } from '@/components/shared/searching'
import type { FilterState, FilterOption } from '@/components/shared/searching'
import { Eye, Pencil, Trash2, Package, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'
import { useAppForm } from '@/components/shared/forms/form-context'
import type { Product } from '@/types/product'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export const productSchema = z.object({
    title: z.string().min(1, 'Product title is required'),
    image: z.string(),
    sku: z.string().min(1, 'SKU is required'),
    category: z.string().min(1, 'Category is required'),
    price: z.number().min(0, 'Price must be positive'),
    status: z.enum(['Active', 'Low Stock', 'Out of Stock']),
})

export interface ProductsUIProps {
    products: Product[]
    totalProducts: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    onResetSearch: () => void
    onSaveProduct: (id: number | null, values: z.infer<typeof productSchema>) => void
    onDeleteProduct: (id: number) => void
    onBulkDelete?: (ids: string[]) => void
    onBulkStatusChange?: (ids: string[], status: string) => void
    isLoading?: boolean
}

export function ProductsUI({
    products,
    totalProducts,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onResetSearch,
    onSaveProduct,
    onDeleteProduct,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: ProductsUIProps) {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [editingProduct, setEditingProduct] = useState<Product | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const filterOptions: FilterOption[] = useMemo(
        () => [
            {
                id: 'status',
                label: 'Status',
                icon: Package,
                type: 'select',
                options: [
                    { label: 'Active', value: 'Active' },
                    { label: 'Low Stock', value: 'Low Stock' },
                    { label: 'Out of Stock', value: 'Out of Stock' },
                ],
            },
            {
                id: 'category',
                label: 'Category',
                icon: Package,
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

    const openView = (product: Product) => {
        setViewingProduct(product)
        setIsViewOpen(true)
    }

    const openEdit = (product: Product) => {
        setEditingProduct(product)
        setIsEditOpen(true)
    }

    const handleDelete = (product: Product) => {
        if (confirm(`Are you sure you want to delete "${product.title}"?`)) {
            onDeleteProduct(product.id)
            toast.success('Product deleted successfully')
        }
    }

    const handleAddSubmit = (values: z.infer<typeof productSchema>) => {
        onSaveProduct(null, values)
        setIsAddOpen(false)
        toast.success('Product added successfully')
    }

    const handleEditSubmit = (values: z.infer<typeof productSchema>) => {
        if (editingProduct) {
            onSaveProduct(editingProduct.id, values)
            setIsEditOpen(false)
            setEditingProduct(null)
            toast.success('Product updated successfully')
        }
    }

    const columns: DataTableColumn<Product>[] = useMemo(
        () => [
            {
                key: 'title',
                header: 'TITLE',
                render: (p) => <span className="text-foreground font-medium">{p.title}</span>,
            },
            {
                key: 'image',
                header: 'IMAGE',
                render: (p) => (
                    <div className="size-10 rounded-lg overflow-hidden shrink-0 bg-muted">
                        <img src={p.image} alt={p.title} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'sku',
                header: 'SKU',
                render: (p) => <span className="text-muted-foreground font-medium">{p.sku}</span>,
            },
            {
                key: 'category',
                header: 'CATEGORY',
                render: (p) => <span className="text-muted-foreground font-medium">{p.category}</span>,
            },
            {
                key: 'price',
                header: 'PRICE',
                render: (p) => <span className="text-muted-foreground font-medium">${p.price}</span>,
            },
            {
                key: 'status',
                header: 'STATUS',
                render: (p) => {
                    const isActive = p.status === 'Active'
                    const isLowStock = p.status === 'Low Stock'
                    return (
                        <Badge
                            variant="outline"
                            className={
                                isActive
                                    ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                    : isLowStock
                                      ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-warning/10 text-warning border-warning/20'
                                      : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                            }
                        >
                            <span
                                className={cn(
                                    'size-1.5 rounded-full',
                                    isActive ? 'bg-success animate-pulse' : isLowStock ? 'bg-warning animate-pulse' : 'bg-destructive',
                                )}
                                aria-hidden="true"
                            />
                            {p.status}
                        </Badge>
                    )
                },
            },
            {
                key: 'action',
                header: 'ACTION',
                render: (p) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-info/10 text-info hover:bg-info/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => openView(p)}
                                        aria-label={`View product ${p.title}`}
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
                                        onClick={() => openEdit(p)}
                                        aria-label={`Edit product ${p.title}`}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Edit product</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => handleDelete(p)}
                                        aria-label={`Delete product ${p.title}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Delete product</TooltipContent>
                            </Tooltip>
                        </div>
                    </TooltipProvider>
                ),
            },
        ],
        [],
    )

    const bulkStatusOptions = useMemo(
        () => [
            { label: 'Active', value: 'Active' },
            { label: 'Low Stock', value: 'Low Stock' },
            { label: 'Out of Stock', value: 'Out of Stock' },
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
                <Button onClick={() => setIsAddOpen(true)} className="gap-2">
                    <Plus className="size-4" />
                    Add Product
                </Button>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={products}
                total={totalProducts}
                page={page}
                limit={limit}
                noun="products"
                emptyIcon={<Package className="h-6 w-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                onBulkDelete={
                    onBulkDelete
                        ? (ids) => {
                              onBulkDelete(ids)
                              toast.success(`Deleted ${ids.length} product${ids.length > 1 ? 's' : ''}`)
                          }
                        : undefined
                }
                onBulkStatusChange={
                    onBulkStatusChange
                        ? (ids, status) => {
                              onBulkStatusChange(ids, status)
                              toast.success(`Updated status for ${ids.length} product${ids.length > 1 ? 's' : ''} to ${status}`)
                          }
                        : undefined
                }
                bulkStatusOptions={bulkStatusOptions}
            />

            {/* Add Product Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Add New Product</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Enter the details of the new product to add it to the catalog.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        <ProductForm
                            defaultValues={{ title: '', image: '', sku: '', category: '', price: 0, status: 'Active' }}
                            onSubmit={handleAddSubmit}
                            submitLabel="Add Product"
                        />
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Product Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Product Details</DialogTitle>
                    </DialogHeader>
                    {viewingProduct && (
                        <div className="space-y-4 mt-2">
                            <div className="flex items-center gap-4">
                                <div className="size-20 rounded-lg overflow-hidden shrink-0 bg-muted">
                                    <img src={viewingProduct.image} alt={viewingProduct.title} className="size-full object-cover" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-foreground">{viewingProduct.title}</h3>
                                    <p className="text-sm text-muted-foreground">SKU: {viewingProduct.sku}</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Category</div>
                                    <div className="font-semibold text-base text-foreground">{viewingProduct.category}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Price</div>
                                    <div className="font-semibold text-base text-foreground">${viewingProduct.price}</div>
                                </div>
                            </div>
                            <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                <div className="text-sm text-muted-foreground mb-1">Status</div>
                                <span
                                    className={
                                        viewingProduct.status === 'Active'
                                            ? 'text-success font-semibold'
                                            : viewingProduct.status === 'Low Stock'
                                              ? 'text-warning font-semibold'
                                              : 'text-destructive font-semibold'
                                    }
                                >
                                    {viewingProduct.status}
                                </span>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Product Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Edit Product</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Modify details for {editingProduct?.title}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        {editingProduct && (
                            <ProductForm
                                key={editingProduct.id}
                                defaultValues={{
                                    title: editingProduct.title,
                                    image: editingProduct.image,
                                    sku: editingProduct.sku,
                                    category: editingProduct.category,
                                    price: editingProduct.price,
                                    status: editingProduct.status,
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

function ProductForm({
    defaultValues,
    onSubmit,
    submitLabel,
}: {
    defaultValues: {
        title: string
        image: string
        sku: string
        category: string
        price: number
        status: 'Active' | 'Low Stock' | 'Out of Stock'
    }
    onSubmit: (values: z.infer<typeof productSchema>) => void
    submitLabel: string
}) {
    const form = useAppForm({
        defaultValues,
        validators: { onChange: productSchema },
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
                    <form.AppField name="title">
                        {(field) => <field.FormInput label="Title" placeholder="Enter product title" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="sku">{(field) => <field.FormInput label="SKU" placeholder="Enter SKU" />}</form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="category">
                        {(field) => (
                            <field.FormSelect
                                label="Category"
                                placeholder="Select category"
                                options={[
                                    { label: 'Men', value: 'Men' },
                                    { label: 'Women', value: 'Women' },
                                    { label: 'Kids', value: 'Kids' },
                                ]}
                            />
                        )}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="price">
                        {(field) => <field.FormInput type="number" label="Price" placeholder="Enter price" />}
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
                                    { label: 'Low Stock', value: 'Low Stock' },
                                    { label: 'Out of Stock', value: 'Out of Stock' },
                                ]}
                            />
                        )}
                    </form.AppField>
                </div>

                <div className="md:col-span-2">
                    <form.AppField name="image">{(field) => <field.FormImage label="Image" folder="products" />}</form.AppField>
                </div>
            </div>

            <form.AppForm>
                <form.FormSubmit label={submitLabel} className="w-full mt-4" />
            </form.AppForm>
        </form>
    )
}
