import type { ComponentProps, ReactNode } from 'react'
import { ChevronDown, Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import { DataTable } from '@/components/shared/datatables'
import type { DataTableColumn } from '@/components/shared/datatables'
import { PageHeader } from '@/components/shared/overview'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterBuilderProps } from '@/components/shared/searching'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { useManagementRecords } from '@/hooks/use-management-records'

export type ManagementActions<T extends { id: string }, Input extends { id: string } = T> = ReturnType<
    typeof useManagementRecords<T, Input>
>

export function ManagementPage<T extends { id: string }>({
    title,
    description,
    noun,
    rows,
    columns,
    search,
    filter,
    loading,
    error,
    showFooter = false,
    onRetry,
    onAdd,
}: {
    title: string
    description: string
    noun: string
    rows: T[]
    columns: DataTableColumn<T>[]
    search: string
    filter?: FilterBuilderProps
    loading: boolean
    error: boolean
    showFooter?: boolean
    onRetry: () => void
    onAdd?: () => void
}) {
    return (
        <section className="flex min-w-0 flex-col gap-6">
            <PageHeader title={title} description={description} />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                    <SearchInput
                        value={search}
                        aria-label={`Search ${title.toLowerCase()}`}
                        placeholder="Search"
                        className="h-11 max-w-sm flex-[1_1_12rem]"
                    />
                    {filter && <FilterBuilder {...filter} disabled={loading || error} />}
                </div>
                {onAdd && (
                    <Button className="h-11 rounded-xl px-4" onClick={onAdd}>
                        <Plus aria-hidden="true" /> Add {noun}
                    </Button>
                )}
            </div>
            {error ? (
                <div role="alert" className="flex items-center justify-between gap-4 rounded-xl border border-border p-4 text-sm">
                    <span>Unable to load the list.</span>
                    <Button variant="outline" onClick={onRetry}>
                        Retry
                    </Button>
                </div>
            ) : (
                <DataTable
                    data={rows}
                    columns={columns}
                    noun={noun === 'Company' ? 'companies' : `${noun.toLowerCase()}s`}
                    loading={loading}
                    headerVariant="muted"
                    borderedColumns
                    showFooter={showFooter}
                    enableRowSelection={false}
                    selectionMode="none"
                    enableColumnVisibility={false}
                    enableColumnReordering={false}
                />
            )}
        </section>
    )
}

export function RecordActions<T extends { id: string; name: string }>({
    record,
    actions,
    menu = false,
    onAssign,
    canEdit = true,
    canDelete = true,
}: {
    record: T
    actions: Pick<ManagementActions<T>, 'setPanel'>
    menu?: boolean
    onAssign?: () => void
    canEdit?: boolean
    canDelete?: boolean
}) {
    if (menu) {
        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button aria-label={`Actions for ${record.name}`}>
                        Action <ChevronDown aria-hidden="true" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => actions.setPanel({ kind: 'view', record })}>View</DropdownMenuItem>
                    {onAssign && <DropdownMenuItem onSelect={onAssign}>Assign role</DropdownMenuItem>}
                    {canEdit && <DropdownMenuItem onSelect={() => actions.setPanel({ kind: 'edit', record })}>Edit</DropdownMenuItem>}
                    {canDelete && (
                        <DropdownMenuItem variant="destructive" onSelect={() => actions.setPanel({ kind: 'delete', record })}>
                            Delete
                        </DropdownMenuItem>
                    )}
                </DropdownMenuContent>
            </DropdownMenu>
        )
    }

    return (
        <div className="flex items-center gap-2">
            <Button
                size="icon-sm"
                variant="ghost"
                className="rounded-full bg-primary/10 text-primary"
                aria-label={`View ${record.name}`}
                onClick={() => actions.setPanel({ kind: 'view', record })}
            >
                <Eye aria-hidden="true" />
            </Button>
            {canEdit && (
                <Button
                    size="icon-sm"
                    variant="ghost"
                    className="rounded-full bg-muted"
                    aria-label={`Edit ${record.name}`}
                    onClick={() => actions.setPanel({ kind: 'edit', record })}
                >
                    <Pencil aria-hidden="true" />
                </Button>
            )}
            {canDelete && (
                <Button
                    size="icon-sm"
                    variant="ghost"
                    className="rounded-full bg-destructive/10 text-destructive"
                    aria-label={`Delete ${record.name}`}
                    onClick={() => actions.setPanel({ kind: 'delete', record })}
                >
                    <Trash2 aria-hidden="true" />
                </Button>
            )}
        </div>
    )
}

export function ManagementDialogs<T extends { id: string; name: string }, Input extends { id: string } = T>({
    noun,
    actions,
    details,
    editor,
}: {
    noun: string
    actions: ManagementActions<T, Input>
    details: (record: T) => [string, ReactNode][]
    editor: (record?: T) => ReactNode
}) {
    const { panel, setPanel, busy, onDelete } = actions
    if (!panel) return null
    const close = (open: boolean) => {
        if (!open && !busy) setPanel(null)
    }

    if (panel.kind === 'delete') {
        return (
            <AlertDialog open onOpenChange={close}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete {noun.toLowerCase()}?</AlertDialogTitle>
                        <AlertDialogDescription>Remove {panel.record.name} from the directory?</AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={busy}>Cancel</AlertDialogCancel>
                        <Button variant="destructive" disabled={busy} onClick={() => onDelete(panel.record.id)}>
                            {busy ? 'Deleting…' : 'Delete'}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        )
    }

    return (
        <Dialog open onOpenChange={close}>
            <DialogContent showCloseButton={!busy}>
                <DialogHeader>
                    <DialogTitle>
                        {panel.kind === 'view' ? panel.record.name : `${panel.kind === 'add' ? 'Add' : 'Edit'} ${noun}`}
                    </DialogTitle>
                    <DialogDescription>
                        {panel.kind === 'view' ? `${noun} details` : `Enter the ${noun.toLowerCase()} details below.`}
                    </DialogDescription>
                </DialogHeader>
                {panel.kind === 'view' ? (
                    <dl className="grid gap-3">
                        {details(panel.record).map(([label, value]) => (
                            <div key={label} className="grid gap-1 rounded-lg border border-border p-3">
                                <dt className="text-muted-foreground">{label}</dt>
                                <dd className="wrap-break-word">{value}</dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    editor(panel.kind === 'add' ? undefined : panel.record)
                )}
            </DialogContent>
        </Dialog>
    )
}

export function RecordField({ label, name, ...props }: ComponentProps<typeof Input> & { label: string; name: string }) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={name}>{label}</Label>
            <Input id={name} name={name} required {...props} />
        </div>
    )
}

export function RecordSelect({
    label,
    name,
    options,
    value,
    onValueChange,
}: {
    label: string
    name: string
    value?: string
    onValueChange?: (value: string) => void
    options: { value: string; label: string }[]
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={name}>{label}</Label>
            <Select name={name} defaultValue={value} onValueChange={onValueChange} required>
                <SelectTrigger id={name} className="w-full">
                    <SelectValue placeholder={`Select ${label.toLowerCase()}`} />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )
}

const statusOptions = ['Active', 'Inactive'].map((status) => ({ value: status, label: status }))

export function RecordStatusSelect({ value = 'Active' }: { value?: string }) {
    return <RecordSelect name="status" label="Status" options={statusOptions} value={value} />
}

export function StatusLabel({ status }: { status: string }) {
    return <span className={status === 'Active' ? 'text-primary' : 'text-muted-foreground'}>{status}</span>
}

export function ModuleBadge({ children }: { children: ReactNode }) {
    return (
        <Badge variant="ghost" className="rounded-md bg-success/10 text-success">
            {children}
        </Badge>
    )
}

export function RecordSubmit({ busy }: { busy: boolean }) {
    return (
        <Button type="submit" disabled={busy} className="justify-self-end">
            {busy ? 'Saving…' : 'Save changes'}
        </Button>
    )
}
