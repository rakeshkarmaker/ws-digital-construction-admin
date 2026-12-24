import type { ComponentProps, ReactNode } from 'react'
import { Eye, Pencil, Trash2, UserPlus } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { useManagementRecords } from '@/hooks/use-management-records'

export type ManagementActions<T extends { id: string }, TInput extends { id: string } = T> = ReturnType<
    typeof useManagementRecords<T, TInput>
>

export function RecordActions<T extends { id: string; name: string }>({
    record,
    actions,
    onAssign,
    canEdit = true,
    canDelete = true,
}: {
    record: T
    actions: Pick<ManagementActions<T>, 'setPanel'>
    onAssign?: () => void
    canEdit?: boolean
    canDelete?: boolean
}) {
    return (
        <div className="flex items-center gap-1">
            <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label={`View ${record.name}`}
                onClick={() => actions.setPanel({ kind: 'view', record })}
            >
                <Eye aria-hidden="true" /> View
            </Button>
            {onAssign && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Assign role ${record.name}`}
                    title="Assign role"
                    onClick={onAssign}
                >
                    <UserPlus aria-hidden="true" />
                </Button>
            )}
            {canEdit && (
                <Button
                    size="icon-sm"
                    variant="ghost"
                    type="button"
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
                    type="button"
                    className="text-destructive"
                    aria-label={`Delete ${record.name}`}
                    onClick={() => actions.setPanel({ kind: 'delete', record })}
                >
                    <Trash2 aria-hidden="true" />
                </Button>
            )}
        </div>
    )
}

export function ManagementDialogs<T extends { id: string; name: string }, TInput extends { id: string } = T>({
    noun,
    actions,
    details,
    editor,
}: {
    noun: string
    actions: ManagementActions<T, TInput>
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
