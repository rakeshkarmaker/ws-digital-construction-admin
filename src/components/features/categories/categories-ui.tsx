import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SearchInput } from '@/components/shared/searching'
import { Eye, Pencil, Trash2, Tags, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'
import { useAppForm } from '@/components/shared/forms/form-context'
import type { Category } from '@/types/category'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export const categorySchema = z.object({
    name: z.string().min(1, 'Category name is required'),
    image: z.string(),
    productCount: z.number().min(0, 'Product count must be positive'),
    status: z.enum(['Active', 'Inactive']),
})

export interface CategoriesUIProps {
    categories: Category[]
    totalCategories: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    onResetSearch: () => void
    onSaveCategory: (id: number | null, values: z.infer<typeof categorySchema>) => void
    onDeleteCategory: (id: number) => void
    onBulkDelete?: (ids: string[]) => void
    onBulkStatusChange?: (ids: string[], status: string) => void
    isLoading?: boolean
}

export function CategoriesUI({
    categories,
    totalCategories,
    page,
    limit,
    searchQuery,
    onSearchChange,
    onResetSearch,
    onSaveCategory,
    onDeleteCategory,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: CategoriesUIProps) {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const openView = (category: Category) => {
        setViewingCategory(category)
        setIsViewOpen(true)
    }

    const openEdit = (category: Category) => {
        setEditingCategory(category)
        setIsEditOpen(true)
    }

    const handleDelete = (category: Category) => {
        if (confirm(`Are you sure you want to delete "${category.name}"?`)) {
            onDeleteCategory(category.id)
            toast.success('Category deleted successfully')
        }
    }

    const handleAddSubmit = (values: z.infer<typeof categorySchema>) => {
        onSaveCategory(null, values)
        setIsAddOpen(false)
        toast.success('Category added successfully')
    }

    const handleEditSubmit = (values: z.infer<typeof categorySchema>) => {
        if (editingCategory) {
            onSaveCategory(editingCategory.id, values)
            setIsEditOpen(false)
            setEditingCategory(null)
            toast.success('Category updated successfully')
        }
    }

    const columns: DataTableColumn<Category>[] = useMemo(
        () => [
            {
                key: 'name',
                header: 'Category Name',
                render: (c) => <span className="text-foreground font-medium">{c.name}</span>,
            },
            {
                key: 'image',
                header: 'Image',
                render: (c) => (
                    <div className="size-10 rounded-lg overflow-hidden shrink-0 bg-muted">
                        <img src={c.image} alt={c.name} className="size-full object-cover" />
                    </div>
                ),
            },
            {
                key: 'productCount',
                header: 'Products',
                render: (c) => <span className="text-muted-foreground font-medium">{c.productCount}</span>,
            },
            {
                key: 'status',
                header: 'Status',
                render: (c) => (
                    <Badge
                        variant="outline"
                        className={
                            c.status === 'Active'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-muted text-muted-foreground border-border/80'
                        }
                    >
                        <span
                            className={cn(
                                'size-1.5 rounded-full',
                                c.status === 'Active' ? 'bg-success animate-pulse' : 'bg-muted-foreground',
                            )}
                            aria-hidden="true"
                        />
                        {c.status}
                    </Badge>
                ),
            },
            {
                key: 'action',
                header: 'Action',
                render: (c) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-info/10 text-info hover:bg-info/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => openView(c)}
                                        aria-label={`View category ${c.name}`}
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
                                        onClick={() => openEdit(c)}
                                        aria-label={`Edit category ${c.name}`}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Edit category</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => handleDelete(c)}
                                        aria-label={`Delete category ${c.name}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Delete category</TooltipContent>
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
            { label: 'Inactive', value: 'Inactive' },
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
                </div>
                <Button onClick={() => setIsAddOpen(true)} className="gap-2">
                    <Plus className="size-4" />
                    Add Category
                </Button>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={categories}
                total={totalCategories}
                page={page}
                limit={limit}
                noun="categories"
                emptyIcon={<Tags className="h-6 w-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                onBulkDelete={
                    onBulkDelete
                        ? (ids) => {
                              onBulkDelete(ids)
                              toast.success(`Deleted ${ids.length} categor${ids.length > 1 ? 'ies' : 'y'}`)
                          }
                        : undefined
                }
                onBulkStatusChange={
                    onBulkStatusChange
                        ? (ids, status) => {
                              onBulkStatusChange(ids, status)
                              toast.success(`Updated status for ${ids.length} categor${ids.length > 1 ? 'ies' : 'y'} to ${status}`)
                          }
                        : undefined
                }
                bulkStatusOptions={bulkStatusOptions}
            />

            {/* Add Category Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Add New Category</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Enter the details of the new category.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        <CategoryForm
                            defaultValues={{ name: '', image: '', productCount: 0, status: 'Active' }}
                            onSubmit={handleAddSubmit}
                            submitLabel="Add Category"
                        />
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Category Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Category Details</DialogTitle>
                    </DialogHeader>
                    {viewingCategory && (
                        <div className="space-y-4 mt-2">
                            <div className="flex items-center gap-4">
                                <div className="size-16 rounded-lg overflow-hidden shrink-0 bg-muted">
                                    <img src={viewingCategory.image} alt={viewingCategory.name} className="size-full object-cover" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-lg text-foreground">{viewingCategory.name}</h3>
                                    <p className="text-sm text-muted-foreground">{viewingCategory.productCount} products</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Products</div>
                                    <div className="font-semibold text-base text-foreground">{viewingCategory.productCount}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Status</div>
                                    <span
                                        className={
                                            viewingCategory.status === 'Active'
                                                ? 'text-success font-semibold'
                                                : 'text-muted-foreground font-semibold'
                                        }
                                    >
                                        {viewingCategory.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Category Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Edit Category</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Modify details for {editingCategory?.name}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        {editingCategory && (
                            <CategoryForm
                                key={editingCategory.id}
                                defaultValues={{
                                    name: editingCategory.name,
                                    image: editingCategory.image,
                                    productCount: editingCategory.productCount,
                                    status: editingCategory.status,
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

function CategoryForm({
    defaultValues,
    onSubmit,
    submitLabel,
}: {
    defaultValues: {
        name: string
        image: string
        productCount: number
        status: 'Active' | 'Inactive'
    }
    onSubmit: (values: z.infer<typeof categorySchema>) => void
    submitLabel: string
}) {
    const form = useAppForm({
        defaultValues,
        validators: { onChange: categorySchema },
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
                    <form.AppField name="name">
                        {(field) => <field.FormInput label="Category Name" placeholder="Enter category name" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="productCount">
                        {(field) => <field.FormInput type="number" label="Product Count" placeholder="0" />}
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
                    <form.AppField name="image">{(field) => <field.FormImage label="Image" folder="categories" />}</form.AppField>
                </div>
            </div>

            <form.AppForm>
                <form.FormSubmit label={submitLabel} className="w-full mt-4" />
            </form.AppForm>
        </form>
    )
}
