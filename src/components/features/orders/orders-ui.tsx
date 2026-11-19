import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { SearchInput, FilterBuilder } from '@/components/shared/searching'
import type { FilterState, FilterOption } from '@/components/shared/searching'
import { Eye, Pencil, Trash2, ShoppingBag, Activity, CreditCard } from 'lucide-react'
import { useMemo, useState } from 'react'
import * as z from 'zod'
import { useAppForm } from '@/components/shared/forms/form-context'
import type { Order } from '@/types/order'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

export const orderSchema = z.object({
    userName: z.string().min(1, 'User name is required'),
    email: z.string().email('Please enter a valid email address'),
    orderDate: z.string().min(1, 'Order date is required'),
    price: z.number().min(0, 'Price must be positive'),
    paymentStatus: z.enum(['Paid', 'Unpaid']),
    status: z.enum(['Delivered', 'Pending', 'Canceled']),
})

export interface OrdersUIProps {
    orders: Order[]
    totalOrders: number
    page: number
    limit: number
    searchQuery: string
    onSearchChange: (q: string) => void
    filters: FilterState[]
    onFiltersChange: (filters: FilterState[]) => void
    onResetSearch: () => void
    onSaveOrder: (id: number | null, values: z.infer<typeof orderSchema>) => void
    onDeleteOrder: (id: number) => void
    onBulkDelete?: (ids: string[]) => void
    onBulkStatusChange?: (ids: string[], status: string) => void
    isLoading?: boolean
}

export function OrdersUI({
    orders,
    totalOrders,
    page,
    limit,
    searchQuery,
    onSearchChange,
    filters,
    onFiltersChange,
    onResetSearch,
    onSaveOrder,
    onDeleteOrder,
    onBulkDelete,
    onBulkStatusChange,
    isLoading = false,
}: OrdersUIProps) {
    const [isAddOpen, setIsAddOpen] = useState(false)
    const [viewingOrder, setViewingOrder] = useState<Order | null>(null)
    const [isViewOpen, setIsViewOpen] = useState(false)
    const [editingOrder, setEditingOrder] = useState<Order | null>(null)
    const [isEditOpen, setIsEditOpen] = useState(false)

    const filterOptions: FilterOption[] = useMemo(
        () => [
            {
                id: 'status',
                label: 'Status',
                icon: Activity,
                type: 'select',
                options: [
                    { label: 'Delivered', value: 'Delivered' },
                    { label: 'Pending', value: 'Pending' },
                    { label: 'Canceled', value: 'Canceled' },
                ],
            },
            {
                id: 'paymentStatus',
                label: 'Payment Status',
                icon: CreditCard,
                type: 'select',
                options: [
                    { label: 'Paid', value: 'Paid' },
                    { label: 'Unpaid', value: 'Unpaid' },
                ],
            },
        ],
        [],
    )

    const openView = (order: Order) => {
        setViewingOrder(order)
        setIsViewOpen(true)
    }

    const openEdit = (order: Order) => {
        setEditingOrder(order)
        setIsEditOpen(true)
    }

    const handleDelete = (order: Order) => {
        if (confirm(`Are you sure you want to delete order #${order.id}?`)) {
            onDeleteOrder(order.id)
            toast.success('Order deleted successfully')
        }
    }

    const handleAddSubmit = (values: z.infer<typeof orderSchema>) => {
        onSaveOrder(null, values)
        setIsAddOpen(false)
        toast.success('Order added successfully')
    }

    const handleEditSubmit = (values: z.infer<typeof orderSchema>) => {
        if (editingOrder) {
            onSaveOrder(editingOrder.id, values)
            setIsEditOpen(false)
            setEditingOrder(null)
            toast.success('Order updated successfully')
        }
    }

    const columns: DataTableColumn<Order>[] = useMemo(
        () => [
            {
                key: 'id',
                header: 'ORDER ID',
                render: (o) => <span className="text-muted-foreground font-medium">#{o.id}</span>,
            },
            {
                key: 'userName',
                header: 'USER NAME',
                render: (o) => <span className="text-foreground font-medium">{o.userName}</span>,
            },
            {
                key: 'email',
                header: 'EMAIL',
                render: (o) => <span className="text-muted-foreground font-medium">{o.email}</span>,
            },
            {
                key: 'orderDate',
                header: 'ORDER DATE',
                render: (o) => <span className="text-muted-foreground font-medium">{o.orderDate}</span>,
            },
            {
                key: 'price',
                header: 'PRICE',
                render: (o) => <span className="text-muted-foreground font-medium">${o.price}</span>,
            },
            {
                key: 'paymentStatus',
                header: 'PAYMENT STATUS',
                render: (o) => (
                    <Badge
                        variant="outline"
                        className={
                            o.paymentStatus === 'Paid'
                                ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                        }
                    >
                        <span
                            className={cn(
                                'size-1.5 rounded-full',
                                o.paymentStatus === 'Paid' ? 'bg-success animate-pulse' : 'bg-destructive',
                            )}
                            aria-hidden="true"
                        />
                        {o.paymentStatus}
                    </Badge>
                ),
            },
            {
                key: 'status',
                header: 'STATUS',
                render: (o) => {
                    const isDelivered = o.status === 'Delivered'
                    const isPending = o.status === 'Pending'
                    return (
                        <Badge
                            variant="outline"
                            className={
                                isDelivered
                                    ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success border-success/20'
                                    : isPending
                                      ? 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-warning/10 text-warning border-warning/20'
                                      : 'inline-flex items-center gap-1.5 px-2.5 py-0.5 text-xs font-medium rounded-full bg-destructive/10 text-destructive border-destructive/20'
                            }
                        >
                            <span
                                className={cn(
                                    'size-1.5 rounded-full',
                                    isDelivered ? 'bg-success animate-pulse' : isPending ? 'bg-warning animate-pulse' : 'bg-destructive',
                                )}
                                aria-hidden="true"
                            />
                            {o.status}
                        </Badge>
                    )
                },
            },
            {
                key: 'action',
                header: 'ACTION',
                render: (o) => (
                    <TooltipProvider delayDuration={200}>
                        <div className="flex items-center gap-1.5 sm:gap-2">
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-info/10 text-info hover:bg-info/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => openView(o)}
                                        aria-label={`View order #${o.id}`}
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
                                        onClick={() => openEdit(o)}
                                        aria-label={`Edit order #${o.id}`}
                                    >
                                        <Pencil className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Edit order</TooltipContent>
                            </Tooltip>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon-sm"
                                        className="size-7.5 rounded-full bg-destructive/10 text-destructive hover:bg-destructive/20 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                                        onClick={() => handleDelete(o)}
                                        aria-label={`Delete order #${o.id}`}
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="top">Delete order</TooltipContent>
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
            { label: 'Pending', value: 'Pending' },
            { label: 'Delivered', value: 'Delivered' },
            { label: 'Canceled', value: 'Canceled' },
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
                    Add Order
                </Button>
            </div>

            <DataTable
                loading={isLoading}
                columns={columns}
                data={orders}
                total={totalOrders}
                page={page}
                limit={limit}
                noun="orders"
                emptyIcon={<ShoppingBag className="h-6 w-6" />}
                onReset={onResetSearch}
                selectionMode="multiple"
                enableColumnVisibility={true}
                onBulkDelete={
                    onBulkDelete
                        ? (ids) => {
                              onBulkDelete(ids)
                              toast.success(`Deleted ${ids.length} order${ids.length > 1 ? 's' : ''}`)
                          }
                        : undefined
                }
                onBulkStatusChange={
                    onBulkStatusChange
                        ? (ids, status) => {
                              onBulkStatusChange(ids, status)
                              toast.success(`Updated status for ${ids.length} order${ids.length > 1 ? 's' : ''} to ${status}`)
                          }
                        : undefined
                }
                bulkStatusOptions={bulkStatusOptions}
            />

            {/* Add Order Dialog */}
            <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Add New Order</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Enter the details of the new order to add it to the system.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        <OrderForm
                            defaultValues={{
                                userName: '',
                                email: '',
                                orderDate: '',
                                price: 0,
                                paymentStatus: 'Paid',
                                status: 'Pending',
                            }}
                            onSubmit={handleAddSubmit}
                            submitLabel="Add Order"
                        />
                    </div>
                </DialogContent>
            </Dialog>

            {/* View Order Dialog */}
            <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
                <DialogContent className="sm:max-w-[450px]">
                    <DialogHeader>
                        <DialogTitle className="text-xl font-bold">Order Details</DialogTitle>
                    </DialogHeader>
                    {viewingOrder && (
                        <div className="space-y-4 mt-2">
                            <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                <div className="text-sm text-muted-foreground mb-1">Order ID</div>
                                <div className="font-semibold text-base text-foreground">#{viewingOrder.id}</div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">User Name</div>
                                    <div className="font-semibold text-base text-foreground">{viewingOrder.userName}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Email</div>
                                    <div className="font-semibold text-base text-foreground">{viewingOrder.email}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Order Date</div>
                                    <div className="font-semibold text-base text-foreground">{viewingOrder.orderDate}</div>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Price</div>
                                    <div className="font-semibold text-base text-foreground">${viewingOrder.price}</div>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Payment Status</div>
                                    <span
                                        className={
                                            viewingOrder.paymentStatus === 'Paid'
                                                ? 'text-success font-semibold'
                                                : 'text-destructive font-semibold'
                                        }
                                    >
                                        {viewingOrder.paymentStatus}
                                    </span>
                                </div>
                                <div className="bg-muted/50 p-4 rounded-xl border border-border">
                                    <div className="text-sm text-muted-foreground mb-1">Status</div>
                                    <span
                                        className={
                                            viewingOrder.status === 'Delivered'
                                                ? 'text-success font-semibold'
                                                : viewingOrder.status === 'Pending'
                                                  ? 'text-warning font-semibold'
                                                  : 'text-destructive font-semibold'
                                        }
                                    >
                                        {viewingOrder.status}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit Order Dialog */}
            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent className="sm:max-w-2xl p-0 overflow-hidden bg-background border-border">
                    <DialogHeader className="px-6 py-5 border-b border-border/70 m-0">
                        <DialogTitle className="text-3xl font-extrabold text-foreground">Edit Order</DialogTitle>
                        <DialogDescription className="text-[15px] font-medium text-muted-foreground mt-1">
                            Modify details for order #{editingOrder?.id}.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="px-6 pb-6 pt-2 max-h-[80vh] overflow-y-auto [&_label]:text-foreground [&_label]:text-[15px] [&_label]:font-medium [&_label]:mb-1.5 [&_label]:block [&_input]:bg-transparent [&_input]:border-border [&_input]:focus-visible:ring-primary/20 [&_input]:placeholder:text-muted-foreground/60 [&_input]:h-11 [&_input]:text-base">
                        {editingOrder && (
                            <OrderForm
                                key={editingOrder.id}
                                defaultValues={{
                                    userName: editingOrder.userName,
                                    email: editingOrder.email,
                                    orderDate: editingOrder.orderDate,
                                    price: editingOrder.price,
                                    paymentStatus: editingOrder.paymentStatus,
                                    status: editingOrder.status,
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

function OrderForm({
    defaultValues,
    onSubmit,
    submitLabel,
}: {
    defaultValues: {
        userName: string
        email: string
        orderDate: string
        price: number
        paymentStatus: 'Paid' | 'Unpaid'
        status: 'Delivered' | 'Pending' | 'Canceled'
    }
    onSubmit: (values: z.infer<typeof orderSchema>) => void
    submitLabel: string
}) {
    const form = useAppForm({
        defaultValues,
        validators: { onChange: orderSchema },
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
                    <form.AppField name="userName">
                        {(field) => <field.FormInput label="User Name" placeholder="Enter user name" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-2">
                    <form.AppField name="email">
                        {(field) => <field.FormInput type="email" label="Email" placeholder="Enter email address" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="orderDate">
                        {(field) => <field.FormInput type="date" label="Order Date" placeholder="Select order date" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="price">
                        {(field) => <field.FormInput type="number" label="Price" placeholder="Enter price" />}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="paymentStatus">
                        {(field) => (
                            <field.FormSelect
                                label="Payment Status"
                                placeholder="Select payment status"
                                options={[
                                    { label: 'Paid', value: 'Paid' },
                                    { label: 'Unpaid', value: 'Unpaid' },
                                ]}
                            />
                        )}
                    </form.AppField>
                </div>

                <div className="md:col-span-1">
                    <form.AppField name="status">
                        {(field) => (
                            <field.FormSelect
                                label="Status"
                                placeholder="Select status"
                                options={[
                                    { label: 'Delivered', value: 'Delivered' },
                                    { label: 'Pending', value: 'Pending' },
                                    { label: 'Canceled', value: 'Canceled' },
                                ]}
                            />
                        )}
                    </form.AppField>
                </div>
            </div>

            <form.AppForm>
                <form.FormSubmit label={submitLabel} className="w-full mt-4" />
            </form.AppForm>
        </form>
    )
}
