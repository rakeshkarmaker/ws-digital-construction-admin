import type { CSSProperties } from 'react'
import { useEffect, useId, useMemo, useState } from 'react'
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
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PaginationComp } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SkeletonBox } from '@/components/ui/skeleton'
import { Checkbox } from '@/components/ui/checkbox'
import { cn } from '@/lib/utils'
import { useSearchParams } from '@/hooks/use-search-params'
import { closestCenter, DndContext, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core'
import type { DragEndEvent } from '@dnd-kit/core'
import { restrictToHorizontalAxis } from '@dnd-kit/modifiers'
import { arrayMove, horizontalListSortingStrategy, SortableContext, useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
    columnFilteringFeature,
    columnOrderingFeature,
    columnVisibilityFeature,
    createFilteredRowModel,
    createPaginatedRowModel,
    createSortedRowModel,
    flexRender,
    globalFilteringFeature,
    metaHelper,
    rowPaginationFeature,
    rowSelectionFeature,
    rowSortingFeature,
    tableFeatures,
    useTable,
} from '@tanstack/react-table'
import type {
    Cell,
    ColumnDef,
    ColumnVisibilityState,
    Header,
    PaginationState,
    RowData,
    RowSelectionState,
    SortingState,
    Updater,
} from '@tanstack/react-table'
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Check,
    ChevronDown,
    GripVertical,
    RotateCcw,
    SearchX,
    SlidersHorizontal,
    Trash2,
    X,
} from 'lucide-react'

const tableConfigFeatures = tableFeatures({
    columnFilteringFeature,
    globalFilteringFeature,
    columnVisibilityFeature,
    columnOrderingFeature,
    rowSortingFeature,
    rowPaginationFeature,
    rowSelectionFeature,
    filteredRowModel: createFilteredRowModel(),
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
    columnMeta: metaHelper<{ className?: string }>(),
})

type TableFeaturesType = typeof tableConfigFeatures

export type DataTableColumn<T extends RowData = any> = {
    key: string
    header: string
    render: (row: T) => React.ReactNode
    className?: string
    enableSorting?: boolean
    enableHiding?: boolean
    accessor?: keyof T | ((row: T) => unknown)
}

export type VisibilityState = ColumnVisibilityState

type DataTableState = {
    sorting: SortingState
    pagination: PaginationState
    columnVisibility: ColumnVisibilityState
    rowSelection: RowSelectionState
    globalFilter: string
}

export type DataTableSelectionMode = 'none' | 'single' | 'multiple'

export type BulkStatusOption = {
    label: string
    value: string
}

export type DataTableProps<T extends RowData = any> = {
    loading?: boolean
    columns: DataTableColumn<T>[]
    data: T[]
    noun?: string
    emptyIcon?: React.ReactNode
    page?: number
    limit?: number
    total?: number
    limitOptions?: number[]
    onReset?: () => void
    state?: Partial<DataTableState>
    onStateChange?: (state: DataTableState) => void
    initialState?: Partial<DataTableState>
    enableRowSelection?: boolean
    selectionMode?: DataTableSelectionMode
    onRowSelectionChange?: (rowSelection: RowSelectionState) => void
    onSelectionChange?: (selectedCount: number, selectedKeys: string[]) => void
    enableColumnVisibility?: boolean
    enableColumnReordering?: boolean
    manualPagination?: boolean
    manualSorting?: boolean
    manualFiltering?: boolean
    getRowId?: (row: T, index: number) => string
    onBulkDelete?: (selectedIds: string[]) => void
    onBulkStatusChange?: (selectedIds: string[], status: string) => void
    bulkStatusOptions?: BulkStatusOption[]
    bulkActionsSlot?: (selectedIds: string[], resetSelection: () => void) => React.ReactNode
    density?: 'compact' | 'normal' | 'relaxed'
    headerVariant?: 'primary' | 'muted'
    showFooter?: boolean
    borderedColumns?: boolean
}

function DraggableTableHeader<T extends RowData>({
    header,
    enableReordering,
    isLast,
    columnsDropdown,
    variant = 'primary',
}: {
    header: Header<TableFeaturesType, T, unknown>
    enableReordering?: boolean
    isLast?: boolean
    columnsDropdown?: React.ReactNode
    variant?: 'primary' | 'muted'
}) {
    const isAction = header.column.id === 'action' || header.column.id === 'actions'
    const canReorder = enableReordering && !isAction

    const { attributes, isDragging, listeners, setNodeRef, transform, transition } = useSortable({
        id: header.column.id,
        disabled: !canReorder,
    })

    const style: CSSProperties = {
        opacity: isDragging ? 0.75 : 1,
        position: 'relative',
        transform: CSS.Translate.toString(transform),
        transition,
        whiteSpace: 'nowrap',
        zIndex: isDragging ? 20 : 0,
    }

    const canSort = header.column.getCanSort()
    const sortState = header.column.getIsSorted()
    const headerLabel = flexRender(header.column.columnDef.header, header.getContext())
    const className = header.column.columnDef.meta?.className

    return (
        <TableHead
            ref={setNodeRef}
            style={style}
            className={cn(
                className,
                isDragging &&
                    (variant === 'muted'
                        ? 'bg-muted shadow-md ring-1 ring-border'
                        : 'bg-primary/90 shadow-md ring-1 ring-primary-foreground/20'),
            )}
        >
            {header.isPlaceholder ? null : (
                <div className="flex items-center justify-between gap-2 w-full min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                        {canReorder && (
                            <button
                                type="button"
                                className={cn(
                                    'inline-flex items-center justify-center size-5 -ml-1 cursor-grab active:cursor-grabbing p-0 transition-opacity select-none rounded',
                                    variant === 'muted'
                                        ? 'text-muted-foreground/60 hover:text-muted-foreground hover:bg-muted'
                                        : 'text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10',
                                )}
                                {...attributes}
                                {...listeners}
                                aria-label={`Drag to reorder ${String(headerLabel)} column`}
                            >
                                <GripVertical className="size-3.5" aria-hidden="true" />
                            </button>
                        )}
                        {canSort ? (
                            <button
                                type="button"
                                onClick={header.column.getToggleSortingHandler()}
                                className={cn(
                                    'flex items-center gap-1 font-semibold cursor-pointer select-none truncate transition-colors',
                                    variant === 'muted' ? 'text-foreground/90 hover:text-foreground' : 'text-inherit',
                                )}
                                aria-label={`Sort by ${String(headerLabel)}`}
                            >
                                <span className="truncate">{headerLabel}</span>
                                {sortState === 'desc' ? (
                                    <ArrowDown className="size-3.5 shrink-0" />
                                ) : sortState === 'asc' ? (
                                    <ArrowUp className="size-3.5 shrink-0" />
                                ) : (
                                    <ArrowUpDown className="size-3.5 shrink-0 opacity-60" />
                                )}
                            </button>
                        ) : (
                            <span className={cn('font-semibold truncate', variant === 'muted' ? 'text-foreground/90' : 'text-inherit')}>
                                {headerLabel}
                            </span>
                        )}
                    </div>
                    {isLast && columnsDropdown && <div className="ml-auto shrink-0 pl-2 pr-1">{columnsDropdown}</div>}
                </div>
            )}
        </TableHead>
    )
}

function DragAlongCell<T extends RowData>({
    cell,
    enableReordering,
}: {
    cell: Cell<TableFeaturesType, T, unknown>
    enableReordering?: boolean
}) {
    const { isDragging, setNodeRef, transform, transition } = useSortable({
        id: cell.column.id,
        disabled: !enableReordering,
    })

    const style: CSSProperties = {
        opacity: isDragging ? 0.75 : 1,
        position: 'relative',
        transform: CSS.Translate.toString(transform),
        transition,
        zIndex: isDragging ? 15 : 0,
    }

    return (
        <TableCell
            ref={setNodeRef}
            style={style}
            className={cn(cell.column.columnDef.meta?.className, isDragging && 'bg-accent/40 shadow-xs')}
        >
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </TableCell>
    )
}

function DataTable<T extends RowData = any>({
    loading = false,
    columns,
    data,
    noun = 'rows',
    emptyIcon,
    page = 1,
    limit = 10,
    total = 0,
    limitOptions = [5, 10, 20],
    onReset,
    state,
    onStateChange,
    initialState,
    enableRowSelection = true,
    selectionMode = 'multiple',
    onRowSelectionChange,
    onSelectionChange,
    enableColumnVisibility = true,
    enableColumnReordering = true,
    manualPagination = false,
    manualSorting = false,
    manualFiltering = true,
    getRowId,
    onBulkDelete,
    onBulkStatusChange,
    bulkStatusOptions,
    bulkActionsSlot,
    density: initialDensity = 'normal',
    headerVariant = 'primary',
    showFooter = true,
    borderedColumns = false,
}: DataTableProps<T>) {
    const mergeSearch = useSearchParams()
    const selectionEnabled = selectionMode !== 'none' || enableRowSelection
    const isMultiSelect = selectionMode === 'multiple' || (selectionMode === 'none' && enableRowSelection)
    const [isBulkDeleteModalOpen, setIsBulkDeleteModalOpen] = useState(false)
    const density = initialDensity

    const defaultGetRowId = useMemo(() => {
        if (getRowId) return getRowId
        return (row: T, index: number) => {
            if (row && typeof row === 'object' && 'id' in row && row.id !== undefined && row.id !== null) {
                return String(row.id)
            }
            return String(index)
        }
    }, [getRowId])

    const defaultState = useMemo<DataTableState>(
        () => ({
            sorting: [],
            pagination: {
                pageIndex: Math.max(page - 1, 0),
                pageSize: limit,
            },
            columnVisibility: {},
            rowSelection: {},
            globalFilter: '',
            ...(initialState ?? {}),
        }),
        [initialState, limit, page],
    )

    const [internalState, setInternalState] = useState<DataTableState>(defaultState)

    useEffect(() => {
        if (state) return
        setInternalState((prev) => ({
            ...prev,
            pagination: {
                ...prev.pagination,
                pageIndex: Math.max(page - 1, 0),
                pageSize: limit,
            },
        }))
    }, [limit, page, state])

    const resolvedState = useMemo(() => {
        const base = {
            ...defaultState,
            ...internalState,
            ...(state ?? {}),
        }

        return {
            ...base,
            pagination: {
                pageIndex: Math.max(base.pagination?.pageIndex ?? 0, 0),
                pageSize: base.pagination?.pageSize ?? limit,
            },
        }
    }, [defaultState, internalState, state, limit])

    const updateState = (changes: Partial<DataTableState>) => {
        const nextState = {
            ...resolvedState,
            ...changes,
            pagination: {
                ...resolvedState.pagination,
                ...(changes.pagination ?? {}),
            },
        }

        if (onStateChange) {
            onStateChange(nextState)
            return
        }

        setInternalState(nextState)
    }

    const [columnOrder, setColumnOrder] = useState<string[]>(() => columns.map((col) => col.key))

    useEffect(() => {
        setColumnOrder((prev) => {
            const currentKeys = columns.map((col) => col.key)
            const newOrder = prev.filter((key) => currentKeys.includes(key))
            for (const key of currentKeys) {
                if (!newOrder.includes(key)) {
                    newOrder.push(key)
                }
            }
            return newOrder
        })
    }, [columns])

    const dndId = useId()
    const sensors = useSensors(
        useSensor(MouseSensor, {
            activationConstraint: {
                distance: 4,
            },
        }),
        useSensor(TouchSensor, {
            activationConstraint: {
                delay: 150,
                tolerance: 5,
            },
        }),
        useSensor(KeyboardSensor, {}),
    )

    function handleDragEnd(event: DragEndEvent) {
        const { active, over } = event
        if (active && over && active.id !== over.id) {
            setColumnOrder((order) => {
                const oldIndex = order.indexOf(active.id as string)
                const newIndex = order.indexOf(over.id as string)
                return arrayMove(order, oldIndex, newIndex)
            })
        }
    }

    const columnDefs = useMemo<ColumnDef<TableFeaturesType, T, unknown>[]>(
        () =>
            columns.map((col) => ({
                id: col.key,
                accessorFn: (row: T) => {
                    if (typeof col.accessor === 'function') {
                        return col.accessor(row)
                    }

                    if (typeof col.accessor === 'string') {
                        return (row as Record<string, unknown>)[col.accessor]
                    }

                    return (row as Record<string, unknown>)[col.key] ?? undefined
                },
                enableSorting: col.enableSorting ?? col.key !== 'action',
                enableHiding: col.enableHiding ?? (col.key !== 'action' && col.key !== '_select'),
                header: col.header,
                cell: ({ row }) => col.render(row.original),
                meta: { className: col.className },
            })),
        [columns],
    )

    const table = useTable({
        features: tableConfigFeatures,
        data,
        columns: columnDefs,
        state: {
            sorting: resolvedState.sorting,
            pagination: resolvedState.pagination,
            columnVisibility: resolvedState.columnVisibility,
            rowSelection: resolvedState.rowSelection,
            globalFilter: resolvedState.globalFilter,
            columnOrder,
        },
        onColumnOrderChange: setColumnOrder,
        onSortingChange: (updater: Updater<SortingState>) => {
            const nextSorting = typeof updater === 'function' ? updater(resolvedState.sorting) : updater
            updateState({ sorting: nextSorting })
        },
        onPaginationChange: (updater: Updater<PaginationState>) => {
            const nextPagination = typeof updater === 'function' ? updater(resolvedState.pagination) : updater
            updateState({ pagination: nextPagination })
        },
        onColumnVisibilityChange: (updater: Updater<ColumnVisibilityState>) => {
            const nextVisibility = typeof updater === 'function' ? updater(resolvedState.columnVisibility) : updater
            updateState({ columnVisibility: nextVisibility })
        },
        onRowSelectionChange: (updater: Updater<RowSelectionState>) => {
            const nextSelection = typeof updater === 'function' ? updater(resolvedState.rowSelection) : updater
            updateState({ rowSelection: nextSelection })
            onRowSelectionChange?.(nextSelection)
            const keys = Object.keys(nextSelection).filter((k) => nextSelection[k])
            onSelectionChange?.(keys.length, keys)
        },
        onGlobalFilterChange: (value: string) => updateState({ globalFilter: value }),
        manualPagination,
        manualSorting,
        manualFiltering,
        enableRowSelection: selectionEnabled,
        pageCount: manualPagination ? Math.max(1, Math.ceil(total / Math.max(resolvedState.pagination.pageSize, 1))) : undefined,
        getRowId: defaultGetRowId,
    })

    const rows = table.getRowModel().rows
    const selectedRowKeys = Object.keys(resolvedState.rowSelection).filter((k) => resolvedState.rowSelection[k])
    const selectedCount = selectedRowKeys.length

    const resetSelection = () => {
        table.resetRowSelection()
        updateState({ rowSelection: {} })
        onRowSelectionChange?.({})
        onSelectionChange?.(0, [])
    }

    if (loading) {
        const rowCount = limit || 10

        return (
            <div className="flex flex-col gap-4 w-full">
                <div className="overflow-x-auto rounded-lg border border-border w-full">
                    <Table className="w-full">
                        <TableHeader
                            className={
                                headerVariant === 'muted'
                                    ? 'bg-primary/10 [&_th]:h-11 [&_th]:text-foreground'
                                    : 'bg-primary [&_th]:text-primary-foreground [&_th]:text-[11px] [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wider [&_th]:rounded-b-none [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl [&_th:first-child]:rounded-bl-none [&_th:last-child]:rounded-br-none'
                            }
                        >
                            <TableRow className="hover:bg-transparent border-0">
                                {selectionEnabled && (
                                    <TableHead className="w-10">
                                        <div className="flex items-center justify-center">
                                            <div className="size-4 rounded border border-primary-foreground/30 opacity-40" />
                                        </div>
                                    </TableHead>
                                )}
                                {columns.map((col) => (
                                    <TableHead key={col.key} className={col.className}>
                                        <div className="flex items-center gap-1 font-semibold text-inherit">
                                            <span>{col.header}</span>
                                        </div>
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {Array.from({ length: rowCount }).map((_, rowIdx) => (
                                <TableRow key={rowIdx}>
                                    {selectionEnabled && (
                                        <TableCell className="w-10">
                                            <SkeletonBox className="size-4 rounded" />
                                        </TableCell>
                                    )}
                                    {columns.map((col, colIdx) => {
                                        const key = col.key.toLowerCase()
                                        const header = col.header.toLowerCase()

                                        if (key === 'action' || key === 'actions' || header.includes('action')) {
                                            return (
                                                <TableCell key={col.key} className={col.className}>
                                                    <div className="flex items-center justify-end gap-1.5 py-0.5">
                                                        <SkeletonBox className="size-8 rounded-lg" />
                                                        <SkeletonBox className="size-8 rounded-lg" />
                                                    </div>
                                                </TableCell>
                                            )
                                        }

                                        if (key.includes('status') || header.includes('status')) {
                                            return (
                                                <TableCell key={col.key} className={col.className}>
                                                    <SkeletonBox className="h-6 w-20 rounded-full" />
                                                </TableCell>
                                            )
                                        }

                                        if (key === 'id' || header === 'id' || header.includes('order id')) {
                                            return (
                                                <TableCell key={col.key} className={col.className}>
                                                    <SkeletonBox className="h-4 w-12 rounded" />
                                                </TableCell>
                                            )
                                        }

                                        if (
                                            key.includes('price') ||
                                            key.includes('amount') ||
                                            key.includes('total') ||
                                            key.includes('revenue')
                                        ) {
                                            return (
                                                <TableCell key={col.key} className={col.className}>
                                                    <SkeletonBox className="h-4 w-16 rounded" />
                                                </TableCell>
                                            )
                                        }

                                        if (key.includes('date') || header.includes('date')) {
                                            return (
                                                <TableCell key={col.key} className={col.className}>
                                                    <SkeletonBox className="h-4 w-24 rounded" />
                                                </TableCell>
                                            )
                                        }

                                        const widths = ['w-3/4', 'w-5/6', 'w-2/3', 'w-4/5', 'w-3/5']
                                        const widthClass = widths[(rowIdx + colIdx) % widths.length]

                                        return (
                                            <TableCell key={col.key} className={col.className}>
                                                <div className="py-1 min-w-28 w-full">
                                                    <SkeletonBox className={cn('h-4 rounded', widthClass)} />
                                                </div>
                                            </TableCell>
                                        )
                                    })}
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>

                {showFooter && (
                    <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 w-full py-2">
                        <SkeletonBox className="h-5 w-44 rounded-md" />
                        <div className="flex items-center justify-center sm:justify-end gap-4 w-full sm:w-auto">
                            <div className="hidden md:flex items-center gap-2">
                                <SkeletonBox className="h-4 w-24 rounded" />
                                <SkeletonBox className="h-8 w-16 rounded-md" />
                            </div>
                            <div className="flex items-center gap-1.5">
                                <SkeletonBox className="h-8 w-8 rounded-md" />
                                <SkeletonBox className="h-8 w-8 rounded-md" />
                                <SkeletonBox className="h-8 w-8 rounded-md" />
                            </div>
                        </div>
                    </div>
                )}
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
                <div className="p-3 rounded-full bg-muted/80 text-muted-foreground">{emptyIcon ?? <SearchX className="h-6 w-6" />}</div>
                <div className="max-w-xs">
                    <h3 className="font-semibold text-foreground">No {noun} found</h3>
                    <p className="text-sm text-muted-foreground">
                        No records matched your search query or active filters. Try clearing your parameters!
                    </p>
                </div>
                {onReset && (
                    <Button variant="outline" size="sm" onClick={onReset}>
                        Reset Filters
                    </Button>
                )}
            </div>
        )
    }

    const hideableColumns = table
        .getAllLeafColumns()
        .filter(
            (column) =>
                typeof column.accessorFn !== 'undefined' && column.getCanHide() && column.id !== 'action' && column.id !== '_select',
        )

    const visibleHideableCount = hideableColumns.filter((c) => c.getIsVisible()).length

    const densityClass =
        density === 'compact'
            ? '[&_td]:py-1.5 [&_td]:px-3.5 [&_th]:py-1.5 [&_th]:px-3.5 text-xs'
            : density === 'relaxed'
              ? '[&_td]:py-4 [&_td]:px-6 [&_th]:py-3 [&_th]:px-6 text-sm'
              : '[&_td]:py-3 [&_td]:px-5 [&_th]:py-2.25 [&_th]:px-5 text-sm'

    const columnsDropdown =
        enableColumnVisibility && hideableColumns.length > 0 ? (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className={cn(
                            'relative inline-flex items-center justify-center size-7 rounded-md border border-primary-foreground/30 bg-primary-foreground/15 hover:bg-primary-foreground/25 text-primary-foreground text-xs font-semibold shadow-xs transition-colors cursor-pointer select-none',
                            headerVariant === 'muted' && 'border-border/80 bg-background/90 hover:bg-muted text-foreground',
                        )}
                        title="Toggle visible columns"
                        aria-label="Toggle visible columns"
                    >
                        <SlidersHorizontal className="size-3.5 shrink-0" />
                        {visibleHideableCount < hideableColumns.length && (
                            <span
                                className={cn(
                                    'absolute -top-1.5 -right-1.5 flex min-w-4 h-4 px-0.5 items-center justify-center rounded-full text-[9px] font-bold shadow-xs select-none pointer-events-none ring-1.5 leading-none',
                                    headerVariant === 'muted'
                                        ? 'bg-primary text-primary-foreground ring-background'
                                        : 'bg-background text-primary ring-primary',
                                )}
                            >
                                {hideableColumns.length - visibleHideableCount}
                            </span>
                        )}
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 max-h-72 overflow-y-auto">
                    <DropdownMenuLabel className="text-[11px] text-muted-foreground uppercase font-semibold">
                        Toggle Columns
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {hideableColumns.map((col) => {
                        const colDef = columns.find((c) => c.key === col.id)
                        const label = colDef?.header ?? col.id
                        return (
                            <DropdownMenuCheckboxItem
                                key={col.id}
                                checked={col.getIsVisible()}
                                onCheckedChange={(val) => col.toggleVisibility(!!val)}
                                className="text-xs cursor-pointer capitalize"
                            >
                                {label}
                            </DropdownMenuCheckboxItem>
                        )
                    })}
                    {visibleHideableCount < hideableColumns.length && (
                        <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                                onClick={() => table.toggleAllColumnsVisible(true)}
                                className="text-xs text-primary font-medium cursor-pointer justify-center"
                            >
                                <RotateCcw className="size-3 mr-1" />
                                Show all ({hideableColumns.length})
                            </DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        ) : null

    return (
        <div className="flex flex-col gap-5 w-full">
            {/* Table Container */}
            <div className="overflow-x-auto rounded-xl border border-border shadow-2xs bg-card">
                <DndContext
                    id={dndId}
                    collisionDetection={closestCenter}
                    modifiers={[restrictToHorizontalAxis]}
                    onDragEnd={handleDragEnd}
                    sensors={sensors}
                >
                    <Table
                        className={cn(
                            'w-full',
                            densityClass,
                            borderedColumns && '[&_th:not(:last-child)]:border-r [&_td:not(:last-child)]:border-r',
                        )}
                    >
                        <TableHeader
                            className={cn(
                                headerVariant === 'muted'
                                    ? 'bg-primary/10 [&_th]:text-foreground [&_th]:text-sm [&_th]:font-semibold [&_th]:tracking-normal [&_th]:border-b [&_th]:border-border [&_th]:h-11 [&_th]:rounded-b-none'
                                    : 'bg-primary [&_th]:text-primary-foreground [&_th]:text-xs [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wider [&_th]:h-9.5 [&_th]:rounded-b-none [&_th:first-child]:rounded-tl-xl [&_th:last-child]:rounded-tr-xl [&_th:first-child]:rounded-bl-none [&_th:last-child]:rounded-br-none',
                            )}
                        >
                            <TableRow className="hover:bg-transparent border-0">
                                {selectionEnabled && (
                                    <TableHead className="w-10 h-9 text-center p-0">
                                        {isMultiSelect ? (
                                            <div className="flex items-center justify-center">
                                                <Checkbox
                                                    aria-label="Select all rows on this page"
                                                    checked={
                                                        table.getIsAllPageRowsSelected()
                                                            ? true
                                                            : table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
                                                              ? 'indeterminate'
                                                              : false
                                                    }
                                                    onCheckedChange={(val) => table.toggleAllPageRowsSelected(!!val)}
                                                    className={cn(
                                                        headerVariant === 'muted'
                                                            ? 'border-muted-foreground/40 bg-background data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary'
                                                            : 'border-primary-foreground/40 bg-primary/20 data-[state=checked]:bg-primary-foreground data-[state=checked]:text-primary data-[state=indeterminate]:bg-primary-foreground data-[state=indeterminate]:text-primary',
                                                    )}
                                                />
                                            </div>
                                        ) : null}
                                    </TableHead>
                                )}
                                {table.getHeaderGroups().map((headerGroup) => (
                                    <SortableContext key={headerGroup.id} items={columnOrder} strategy={horizontalListSortingStrategy}>
                                        {headerGroup.headers.map((header, idx) => (
                                            <DraggableTableHeader
                                                key={header.id}
                                                header={header}
                                                enableReordering={enableColumnReordering}
                                                isLast={idx === headerGroup.headers.length - 1}
                                                columnsDropdown={columnsDropdown}
                                                variant={headerVariant}
                                            />
                                        ))}
                                    </SortableContext>
                                ))}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {rows.map((row) => {
                                const isSelected = row.getIsSelected()
                                return (
                                    <TableRow
                                        key={row.id}
                                        data-state={isSelected ? 'selected' : undefined}
                                        className={cn(
                                            isSelected ? 'bg-primary/5 hover:bg-primary/10 data-[state=selected]:bg-primary/10' : undefined,
                                        )}
                                    >
                                        {selectionEnabled && (
                                            <TableCell className="w-10 text-center">
                                                <div className="flex items-center justify-center">
                                                    <Checkbox
                                                        aria-label={`Select row ${row.id}`}
                                                        checked={isSelected}
                                                        onCheckedChange={(val) => row.toggleSelected(!!val)}
                                                    />
                                                </div>
                                            </TableCell>
                                        )}
                                        <SortableContext items={columnOrder} strategy={horizontalListSortingStrategy}>
                                            {row.getVisibleCells().map((cell) => (
                                                <DragAlongCell key={cell.id} cell={cell} enableReordering={enableColumnReordering} />
                                            ))}
                                        </SortableContext>
                                    </TableRow>
                                )
                            })}
                        </TableBody>
                    </Table>
                </DndContext>
            </div>

            {/* Pagination and Limit Footer */}
            {showFooter && (
                <DataTableFooter
                    page={resolvedState.pagination.pageIndex + 1}
                    limit={resolvedState.pagination.pageSize}
                    total={manualPagination ? total : data.length}
                    onPageChange={(page) => {
                        if (manualPagination) mergeSearch({ page })
                        updateState({ pagination: { ...resolvedState.pagination, pageIndex: page - 1 } })
                    }}
                    onLimitChange={(limit) => {
                        if (manualPagination) mergeSearch({ page: 1, limit })
                        updateState({ pagination: { ...resolvedState.pagination, pageIndex: 0, pageSize: limit } })
                    }}
                    limitOptions={limitOptions}
                    noun={noun}
                />
            )}

            {/* Floating Bulk Action Bar */}
            {selectionEnabled && selectedCount > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 sm:gap-3 bg-card/95 backdrop-blur-md border border-border shadow-2xl rounded-full px-4 sm:px-5 py-2 text-foreground animate-in fade-in slide-in-from-bottom-5 duration-200">
                    <div className="flex items-center gap-2 pr-2.5 border-r border-border/80">
                        <span className="flex size-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground text-[11px] font-bold shadow-xs">
                            {selectedCount}
                        </span>
                        <span className="text-xs font-semibold text-foreground whitespace-nowrap">Selected</span>
                    </div>

                    {bulkStatusOptions && bulkStatusOptions.length > 0 && onBulkStatusChange && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-8 text-xs gap-1.5 rounded-full border-border/80 bg-background hover:bg-muted"
                                >
                                    <span>Set Status</span>
                                    <ChevronDown className="size-3 opacity-60" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="center" side="top" sideOffset={8} className="w-44 shadow-xl">
                                <DropdownMenuLabel className="text-[11px] text-muted-foreground uppercase tracking-wider font-semibold">
                                    Change status to
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                {bulkStatusOptions.map((opt) => (
                                    <DropdownMenuItem
                                        key={opt.value}
                                        onClick={() => {
                                            onBulkStatusChange(selectedRowKeys, opt.value)
                                            resetSelection()
                                        }}
                                        className="text-xs cursor-pointer gap-2"
                                    >
                                        <Check className="size-3 text-primary opacity-0 group-hover:opacity-100" />
                                        <span>{opt.label}</span>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                    {onBulkDelete && (
                        <AlertDialog open={isBulkDeleteModalOpen} onOpenChange={setIsBulkDeleteModalOpen}>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setIsBulkDeleteModalOpen(true)}
                                className="h-8 text-xs gap-1.5 rounded-full font-medium bg-destructive/10 text-destructive hover:bg-destructive/20 hover:text-destructive border border-destructive/20 transition-colors"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Delete ({selectedCount})</span>
                            </Button>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Delete {selectedCount} selected {noun}?
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This will permanently remove the selected {noun} from the system. This action cannot be undone.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => {
                                            onBulkDelete(selectedRowKeys)
                                            resetSelection()
                                            setIsBulkDeleteModalOpen(false)
                                        }}
                                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                        Delete Selected
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}

                    {bulkActionsSlot?.(selectedRowKeys, resetSelection)}

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={resetSelection}
                        className="h-8 px-2.5 text-xs text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors"
                        title="Deselect all rows"
                    >
                        <X className="size-3.5 mr-1" />
                        <span>Deselect</span>
                    </Button>
                </div>
            )}
        </div>
    )
}

type DataTableFooterProps = {
    page: number
    limit: number
    total: number
    onPageChange: (page: number) => void
    onLimitChange: (limit: number) => void
    limitOptions?: number[]
    noun?: string
}

function DataTableFooter({
    page,
    limit,
    total,
    onPageChange,
    onLimitChange,
    limitOptions = [5, 10, 20],
    noun = 'rows',
}: DataTableFooterProps) {
    const from = total > 0 ? (page - 1) * limit + 1 : 0
    const to = Math.min(page * limit, total)

    return (
        <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 w-full">
            <p className="text-sm text-muted-foreground shrink-0 text-center sm:text-left">
                {total > 0 ? (
                    <>
                        Showing <span className="font-semibold text-foreground">{from}</span> to{' '}
                        <span className="font-semibold text-foreground">{to}</span> of{' '}
                        <span className="font-semibold text-foreground">{total}</span> {noun}
                    </>
                ) : (
                    <>No {noun} found</>
                )}
            </p>

            <div className="flex items-center justify-center sm:justify-end gap-4 w-full sm:w-auto">
                <div className="hidden md:flex items-center gap-1.5 text-sm text-muted-foreground">
                    <span>Rows per page:</span>
                    <Select value={String(limit)} onValueChange={(val) => onLimitChange(Number(val))}>
                        <SelectTrigger size="sm">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {limitOptions.map((opt) => (
                                <SelectItem key={opt} value={String(opt)}>
                                    {opt}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <PaginationComp page={page} limit={limit} total={total} onPageChange={onPageChange} />
            </div>
        </div>
    )
}

export { DataTable, DataTableFooter }
