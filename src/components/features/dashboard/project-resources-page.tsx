import { useNavigate } from '@tanstack/react-router'
import { ProjectMedia } from './project-media'
import { MediaPreview, useObjectUrl } from './project-media-preview'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Download, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { projectResourceApi, projectResourceOptions } from '@/api/project-resources'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ManagementDialogs, RecordActions, RecordField, RecordSubmit } from '@/components/features/management/management-ui'
import { ImagePicker } from '@/components/shared/forms/form-image'
import { useManagementRecords } from '@/hooks/use-management-records'
import { hasModulePermission } from '@/lib/permission'
import type { ProjectResource, ProjectResourceInput, ProjectResourceKind } from '@/types/project-resource'
import type { AdminUser } from '@/types/user'

const sections = {
    scans: { title: '3D Scans', singular: 'Scan', empty: 'No scans yet.' },
    photos: { title: 'Progress Photos', singular: 'Photo', empty: 'No photos yet.' },
    documents: { title: 'Documents & Files', singular: 'Document', empty: 'No documents yet.' },
} as const

const imageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

type Row = ProjectResource & { name: string }
type SaveInput = ProjectResourceInput & { id: string; file?: File }

function ResourceEditor({
    record,
    kind,
    saving,
    onSave,
}: {
    record?: Row
    kind: ProjectResourceKind
    saving: boolean
    onSave: (input: SaveInput) => void
}) {
    const replacement = useRef<HTMLInputElement>(null)
    const [file, setFile] = useState<File>()
    const [removeFile, setRemoveFile] = useState(false)
    const [error, setError] = useState('')
    const mediaUrl = useObjectUrl(kind !== 'documents' ? file : undefined)

    function select(next: File) {
        const isDocument = kind === 'documents'
        const supported = isDocument ? /\.(pdf|docx|xlsx|pptx|txt|csv)$/i.test(next.name) : imageTypes.includes(next.type)
        if (!supported || !next.size || next.size > (isDocument ? 10 : 5) * 1024 * 1024) {
            setError(isDocument ? 'Choose a PDF, DOCX, XLSX, PPTX, TXT, or CSV file up to 10 MB.' : 'Choose an image up to 5 MB.')
            return
        }
        setFile(next)
        setRemoveFile(false)
        setError('')
    }

    return (
        <form
            className="grid min-w-0 grid-cols-1 gap-4"
            onSubmit={(event) => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                const text = (key: string) => String(data.get(key) ?? '').trim()
                if (!text('title')) {
                    setError('Enter a title.')
                    return
                }
                if (kind === 'scans' && !text('sourceUrl').toLowerCase().startsWith('https://')) {
                    setError('Enter an HTTPS link to the scan.')
                    return
                }
                if (kind !== 'scans' && !file && !record?.fileName) {
                    setError('Choose a file.')
                    return
                }
                onSave({
                    id: record?.id ?? '',
                    title: text('title'),
                    description: text('description'),
                    capturedOn: kind === 'documents' ? undefined : text('capturedOn'),
                    sourceUrl: kind === 'scans' ? text('sourceUrl') : undefined,
                    removeFile: removeFile ? 'true' : undefined,
                    file,
                })
            }}
        >
            <RecordField name="title" label="Title" defaultValue={record?.title} maxLength={255} />
            {kind === 'scans' && (
                <RecordField
                    name="sourceUrl"
                    label="HTTPS scan link"
                    placeholder="https://"
                    maxLength={2048}
                    type="url"
                    defaultValue={record?.sourceUrl ?? undefined}
                />
            )}
            {kind !== 'documents' && (
                <RecordField
                    name="capturedOn"
                    label="Capture date"
                    type="date"
                    defaultValue={record?.capturedOn ?? undefined}
                    required={false}
                />
            )}
            <div className="grid gap-2">
                <Label htmlFor="resource-description">Description</Label>
                <Textarea id="resource-description" name="description" defaultValue={record?.description ?? undefined} maxLength={4000} />
            </div>
            {kind === 'documents' ? (
                <div className="grid gap-2">
                    <Label htmlFor="project-document-file">{record?.fileName ? 'Replace file' : 'Document file'}</Label>
                    <Input
                        id="project-document-file"
                        type="file"
                        accept=".pdf,.docx,.xlsx,.pptx,.txt,.csv"
                        disabled={saving}
                        onChange={(event) => {
                            const selected = event.target.files?.[0]
                            if (selected) select(selected)
                            event.target.value = ''
                        }}
                    />
                    {(file?.name || record?.fileName) && (
                        <p className="break-all text-sm text-muted-foreground">{file?.name ?? record?.fileName}</p>
                    )}
                </div>
            ) : (
                <>
                    {record?.fileName && !removeFile && !file ? (
                        <div className="flex min-w-0 items-center gap-3 rounded-lg border p-3">
                            <div className="relative grid size-20 shrink-0 place-items-center overflow-hidden rounded-md bg-muted">
                                <MediaPreview item={record} />
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium" title={record.fileName}>
                                    {record.fileName}
                                </p>
                                <input
                                    hidden
                                    ref={replacement}
                                    type="file"
                                    accept={imageTypes.join(',')}
                                    onChange={(event) => {
                                        const next = event.target.files?.[0]
                                        if (next) select(next)
                                        event.target.value = ''
                                    }}
                                />
                                <div className="mt-2 flex flex-wrap gap-2">
                                    <Button type="button" variant="outline" disabled={saving} onClick={() => replacement.current?.click()}>
                                        Replace image
                                    </Button>
                                    {kind === 'scans' && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            disabled={saving}
                                            onClick={() => {
                                                setRemoveFile(true)
                                                setError('')
                                            }}
                                        >
                                            Remove preview
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <ImagePicker
                            label={kind === 'scans' ? 'Optional scan preview' : 'Progress photo'}
                            preview={mediaUrl}
                            accept={imageTypes.join(',')}
                            disabled={saving}
                            onSelect={select}
                            onRemove={() => {
                                setFile(undefined)
                                setError('')
                            }}
                        />
                    )}
                    <p className="text-xs text-muted-foreground">JPEG, PNG, WebP, AVIF or GIF up to 5 MB</p>
                    {removeFile && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={saving}
                            onClick={() => {
                                setRemoveFile(false)
                                setError('')
                            }}
                        >
                            Restore scan preview
                        </Button>
                    )}
                </>
            )}
            {error && (
                <p className="text-destructive" role="alert">
                    {error}
                </p>
            )}
            <RecordSubmit busy={saving} />
        </form>
    )
}

export function ProjectResourcesPage({
    projectId,
    kind,
    user,
    selectedId,
}: {
    projectId: string
    kind: ProjectResourceKind
    user: AdminUser
    selectedId?: string
}) {
    const section = sections[kind]
    const navigate = useNavigate()
    const client = useQueryClient()
    const options = projectResourceOptions(projectId, kind)
    const query = useQuery(options)
    const [search, setSearch] = useState('')
    const actions = useManagementRecords<Row, SaveInput>(
        options.queryKey,
        section.singular,
        ({ id, file, ...input }) => projectResourceApi.save(projectId, kind, id, input, file),
        async (id) => {
            await projectResourceApi.delete(projectId, kind, id)
            if (selectedId === id) void navigate({ to: '/projects/$projectId/scans', params: { projectId }, replace: true })
        },
    )
    const download = useMutation({
        mutationFn: (record: Row) => projectResourceApi.download(client, record),
        onError: (error) => toast.error(error.message),
    })
    const rows = (query.data ?? []).map((record) => ({ ...record, name: record.title }))
    const documents =
        kind !== 'documents'
            ? []
            : rows.filter((record) => (record.title + ' ' + (record.fileName ?? '')).toLowerCase().includes(search.trim().toLowerCase()))
    const canEdit = hasModulePermission(user, 'projects', 'update')
    const canDelete = hasModulePermission(user, 'projects', 'delete')
    const add = hasModulePermission(user, 'projects', 'create') ? () => actions.setPanel({ kind: 'add' }) : undefined
    const view = actions.panel?.kind === 'view' ? actions.panel.record : null

    return (
        <>
            {kind !== 'documents' ? (
                <ProjectMedia
                    key={projectId + kind}
                    projectId={projectId}
                    items={rows}
                    kind={kind}
                    selectedId={selectedId}
                    loading={query.isPending}
                    error={query.error?.message}
                    retry={() => void query.refetch()}
                    add={add}
                    edit={canEdit ? (record) => actions.setPanel({ kind: 'edit', record }) : undefined}
                    remove={canDelete ? (record) => actions.setPanel({ kind: 'delete', record }) : undefined}
                    download={(record) => download.mutate(record)}
                    downloading={download.isPending ? download.variables.id : undefined}
                />
            ) : (
                <section className="grid gap-5">
                    <header className="flex flex-wrap items-center justify-between gap-3">
                        <h1 className="sr-only">{section.title}</h1>
                        <Input
                            className="max-w-sm"
                            aria-label={'Search ' + section.title}
                            placeholder="Search by name"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                        {add && (
                            <Button onClick={add}>
                                <Plus aria-hidden="true" /> Add {section.singular.toLowerCase()}
                            </Button>
                        )}
                    </header>
                    {query.isPending && (
                        <p role="status" className="text-sm text-muted-foreground">
                            Loading {section.title.toLowerCase()}.
                        </p>
                    )}
                    {query.isError && (
                        <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
                            <span>{query.error.message}</span>
                            <Button variant="outline" onClick={() => void query.refetch()}>
                                Retry
                            </Button>
                        </div>
                    )}
                    {!query.isPending && !query.isError && (
                        <div className="grid gap-3">
                            {documents.map((record) => (
                                <Card key={record.id}>
                                    <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                        <div className="min-w-0">
                                            <h2 className="wrap-break-word font-semibold">{record.title}</h2>
                                            {record.fileName && (
                                                <p className="wrap-break-word text-sm text-muted-foreground">{record.fileName}</p>
                                            )}
                                            {record.capturedOn && (
                                                <time className="text-sm text-muted-foreground" dateTime={record.capturedOn}>
                                                    {record.capturedOn}
                                                </time>
                                            )}
                                        </div>
                                        <RecordActions record={record} actions={actions} canEdit={canEdit} canDelete={canDelete} />
                                    </CardContent>
                                </Card>
                            ))}
                            {!documents.length && (
                                <p className="text-muted-foreground">{search ? 'No matching results.' : section.empty}</p>
                            )}
                        </div>
                    )}
                </section>
            )}
            {view ? (
                <Dialog
                    open
                    onOpenChange={(open) => {
                        if (!open) actions.setPanel(null)
                    }}
                >
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{view.title}</DialogTitle>
                            <DialogDescription>{section.singular} details</DialogDescription>
                        </DialogHeader>
                        {view.description && <p className="whitespace-pre-wrap">{view.description}</p>}
                        {view.fileName && (
                            <Button variant="outline" disabled={download.isPending} onClick={() => download.mutate(view)}>
                                <Download /> Download document
                            </Button>
                        )}
                    </DialogContent>
                </Dialog>
            ) : (
                <ManagementDialogs
                    noun={section.singular}
                    actions={actions}
                    details={() => []}
                    editor={(record) => (
                        <ResourceEditor
                            key={record?.id ?? 'new'}
                            record={record}
                            kind={kind}
                            saving={actions.busy}
                            onSave={actions.onSave}
                        />
                    )}
                />
            )}
        </>
    )
}
