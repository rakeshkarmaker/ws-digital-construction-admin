import { Button } from '@/components/ui/button'
import { PaginationComp } from '@/components/ui/pagination'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton, SkeletonBox } from '@/components/ui/skeleton'
import { useSearchParams } from '@/hooks/use-search-params'
import {
    flexRender,
    getCoreRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    getSortedRowModel,
    useReactTable,
} from '@tanstack/react-table'
import type { ColumnDef, PaginationState, RowData, RowSelectionState, SortingState, VisibilityState } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown, SearchX } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'

declare module '@tanstack/react-table' {
    interface ColumnMeta<TData extends RowData, TValue> {
        className?: string
    }
}

export type DataTableColumn<T> = {
    key: string
    header: string
    render: (row: T) => React.ReactNode
    className?: string
    enableSorting?: boolean
    enableHiding?: boolean
    accessor?: keyof T | ((row: T) => unknown)
}

type DataTableState = {
    sorting: SortingState
    pagination: PaginationState
    columnVisibility: VisibilityState
    rowSelection: RowSelectionState
    globalFilter: string
}

export type DataTableSelectionMode = 'none' | 'single' | 'multiple'

export type DataTableProps<T> = {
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
    enableColumnVisibility?: boolean
    manualPagination?: boolean
    manualSorting?: boolean
    manualFiltering?: boolean
    getRowId?: (row: T, index: number) => string
}

function DataTable<T>({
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
    enableRowSelection = false,
    selectionMode = 'none',
    onRowSelectionChange,
    enableColumnVisibility = false,
    manualPagination = true,
    manualSorting = true,
    manualFiltering = true,
    getRowId,
}: DataTableProps<T>) {
    const mergeSearch = useSearchParams()
    const selectionEnabled = selectionMode !== 'none' || enableRowSelection
    const isMultiSelect = selectionMode === 'multiple' || (selectionMode === 'none' && enableRowSelection)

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

    const columnDefs = useMemo<ColumnDef<T, unknown>[]>(
        () =>
            columns.map((col) => ({
                id: col.key,
                accessorFn: (row) => {
                    if (typeof col.accessor === 'function') {
                        return col.accessor(row)
                    }

                    if (typeof col.accessor === 'string') {
                        return row[col.accessor as keyof T]
                    }

                    return (row as Record<string, unknown>)[col.key] ?? undefined
                },
                enableSorting: col.enableSorting ?? col.key !== 'action',
                enableHiding: col.enableHiding ?? true,
                header: col.header,
                cell: ({ row }) => col.render(row.original),
                meta: { className: col.className },
            })),
        [columns],
    )

    const table = useReactTable<T>({
        data,
        columns: columnDefs,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: manualFiltering ? undefined : getFilteredRowModel(),
        getPaginationRowModel: manualPagination ? undefined : getPaginationRowModel(),
        getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
        state: {
            sorting: resolvedState.sorting,
            pagination: resolvedState.pagination,
            columnVisibility: resolvedState.columnVisibility,
            rowSelection: resolvedState.rowSelection,
            globalFilter: resolvedState.globalFilter,
        },
        onSortingChange: (updater) => {
            const nextSorting = typeof updater === 'function' ? updater(resolvedState.sorting) : updater
            updateState({ sorting: nextSorting })
        },
        onPaginationChange: (updater) => {
            const nextPagination = typeof updater === 'function' ? updater(resolvedState.pagination) : updater
            updateState({ pagination: nextPagination })
        },
        onColumnVisibilityChange: (updater) => {
            const nextVisibility = typeof updater === 'function' ? updater(resolvedState.columnVisibility) : updater
            updateState({ columnVisibility: nextVisibility })
        },
        onRowSelectionChange: (updater) => {
            const nextSelection = typeof updater === 'function' ? updater(resolvedState.rowSelection) : updater
            updateState({ rowSelection: nextSelection })
            onRowSelectionChange?.(nextSelection)
        },
        onGlobalFilterChange: (value) => updateState({ globalFilter: value }),
        manualPagination,
        manualSorting,
        manualFiltering,
        enableRowSelection: selectionEnabled,
        pageCount: manualPagination ? Math.max(1, Math.ceil(total / Math.max(resolvedState.pagination.pageSize, 1))) : undefined,
        getRowId,
    })

    const rows = table.getRowModel().rows

    const selectAllCheckboxRef = (element: HTMLInputElement | null) => {
        if (element) {
            element.indeterminate = table.getIsSomeRowsSelected()
        }
    }

    if (loading) {
        const rowCount = limit || 10

        return (
            <div className="flex flex-col gap-4 w-full">
                <div className="overflow-x-auto rounded-lg border border-border w-full">
                    <Table className="w-full">
                        <TableHeader className="bg-primary [&_th]:text-primary-foreground [&_th]:text-[11px] [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wider [&_th:first-child]:rounded-tl-md [&_th:last-child]:rounded-tr-md">
                            <TableRow className="hover:bg-transparent border-0">
                                {selectionEnabled && (
                                    <TableHead className="w-10">
                                        {isMultiSelect ? (
                                            <input
                                                disabled
                                                type="checkbox"
                                                className="size-4 rounded border-border opacity-50"
                                            />
                                        ) : null}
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

    return (
        <div className="flex flex-col gap-4">
            {selectionEnabled && Object.keys(resolvedState.rowSelection).length > 0 && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="font-medium">Selected rows:</span>
                    <span className="rounded-full border border-border px-2 py-1">{Object.keys(resolvedState.rowSelection).length}</span>
                </div>
            )}

            {enableColumnVisibility && Object.keys(resolvedState.columnVisibility).length > 0 && (
                <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                    <span className="font-medium">Visible columns:</span>
                    {columns
                        .filter((col) => !resolvedState.columnVisibility[col.key])
                        .map((col) => (
                            <span key={col.key} className="rounded-full border border-border px-2 py-1">
                                {col.header}
                            </span>
                        ))}
                </div>
            )}

            <div className="overflow-x-auto rounded-lg border border-border gap-4">
                <Table>
                    <TableHeader className="bg-primary [&_th]:text-primary-foreground [&_th]:text-[11px] [&_th]:font-bold [&_th]:uppercase [&_th]:tracking-wider [&_th:first-child]:rounded-tl-md [&_th:last-child]:rounded-tr-md">
                        <TableRow className="hover:bg-transparent border-0">
                            {selectionEnabled && (
                                <TableHead className="w-10">
                                    {isMultiSelect ? (
                                        <input
                                            ref={selectAllCheckboxRef}
                                            aria-label="Select all rows"
                                            type="checkbox"
                                            className="size-4 rounded border-border"
                                            checked={table.getIsAllRowsSelected()}
                                            onChange={table.getToggleAllRowsSelectedHandler()}
                                        />
                                    ) : null}
                                </TableHead>
                            )}
                            {table.getHeaderGroups().map((headerGroup) =>
                                headerGroup.headers.map((header) => {
                                    const canSort = header.column.getCanSort()
                                    const sortState = header.column.getIsSorted()
                                    const headerLabel = flexRender(header.column.columnDef.header, header.getContext())
                                    const className = header.column.columnDef.meta?.className

                                    return (
                                        <TableHead key={header.id} className={className}>
                                            {header.isPlaceholder ? null : (
                                                <div className="flex items-center gap-2">
                                                    {canSort ? (
                                                        <button
                                                            type="button"
                                                            onClick={header.column.getToggleSortingHandler()}
                                                            className="flex items-center gap-1 font-semibold text-inherit"
                                                            aria-label={`Sort by ${String(headerLabel)}`}
                                                        >
                                                            <span>{headerLabel}</span>
                                                            {sortState === 'desc' ? (
                                                                <ArrowDown className="size-3.5" />
                                                            ) : sortState === 'asc' ? (
                                                                <ArrowUp className="size-3.5" />
                                                            ) : (
                                                                <ArrowUpDown className="size-3.5" />
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <span>{headerLabel}</span>
                                                    )}
                                                </div>
                                            )}
                                        </TableHead>
                                    )
                                }),
                            )}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {rows.map((row) => (
                            <TableRow key={row.id}>
                                {selectionEnabled && (
                                    <TableCell className="w-10">
                                        <input
                                            aria-label={`Select row ${row.id}`}
                                            type={isMultiSelect ? 'checkbox' : 'radio'}
                                            className="size-4 rounded border-border"
                                            checked={row.getIsSelected()}
                                            onChange={row.getToggleSelectedHandler()}
                                            name={isMultiSelect ? undefined : `datatable-row-selection-${row.id}`}
                                        />
                                    </TableCell>
                                )}
                                {row.getVisibleCells().map((cell) => (
                                    <TableCell
                                        key={cell.id}
                                        className={cell.column.columnDef.meta?.className}
                                    >
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>

            <DataTableFooter
                page={resolvedState.pagination.pageIndex + 1}
                limit={resolvedState.pagination.pageSize}
                total={total}
                onPageChange={(page) => {
                    mergeSearch({ page })
                    updateState({ pagination: { ...resolvedState.pagination, pageIndex: page - 1 } })
                }}
                onLimitChange={(limit) => {
                    mergeSearch({ page: 1, limit })
                    updateState({ pagination: { ...resolvedState.pagination, pageIndex: 0, pageSize: limit } })
                }}
                limitOptions={limitOptions}
                noun={noun}
            />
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
