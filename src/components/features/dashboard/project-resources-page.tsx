import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useMutation, useQuery } from '@tanstack/react-query'
import { Download, ExternalLink, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { projectOptions } from '@/api/projects'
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

function useObjectUrl(blob: Blob | undefined) {
    const [url, setUrl] = useState<string>()
    useEffect(() => {
        if (!blob) {
            setUrl(undefined)
            return
        }
        const next = URL.createObjectURL(blob)
        setUrl(next)
        return () => URL.revokeObjectURL(next)
    }, [blob])
    return url
}

function ResourcePreview({ resource }: { resource: ProjectResource }) {
    const media = useQuery({
        queryKey: ['project-resource-file', resource.id, resource.updatedAt],
        queryFn: () => projectResourceApi.file(resource),
        retry: false,
        gcTime: 0,
    })
    const url = useObjectUrl(media.data)
    if (media.isError)
        return (
            <p role="alert" className="text-destructive">
                Unable to load the preview.
            </p>
        )
    return url ? (
        <img src={url} alt={resource.title} className="max-h-88 w-full rounded-md object-contain" />
    ) : (
        <p role="status">Loading preview.</p>
    )
}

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
            className="grid gap-4"
            onSubmit={(event) => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                const text = (key: string) => String(data.get(key) ?? '').trim()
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
                <RecordField name="sourceUrl" label="HTTPS scan link" type="url" defaultValue={record?.sourceUrl ?? undefined} />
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
                    <ImagePicker
                        label={kind === 'scans' ? 'Optional scan preview' : 'Progress photo'}
                        preview={mediaUrl}
                        accept={imageTypes.join(',')}
                        disabled={saving}
                        onSelect={select}
                        onRemove={() => setFile(undefined)}
                    />
                    {!file && record?.fileName && !removeFile && (
                        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                            <span>Current image: {record.fileName}</span>
                            {kind === 'scans' && (
                                <Button type="button" variant="ghost" size="sm" onClick={() => setRemoveFile(true)}>
                                    Remove preview
                                </Button>
                            )}
                        </div>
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
    const project = useQuery(projectOptions(projectId))
    const options = projectResourceOptions(projectId, kind)
    const query = useQuery(options)
    const [search, setSearch] = useState('')
    const actions = useManagementRecords<Row, SaveInput>(
        options.queryKey,
        section.singular,
        ({ id, file, ...input }) => projectResourceApi.save(projectId, kind, id, input, file),
        (id) => projectResourceApi.delete(projectId, kind, id),
    )
    const download = useMutation({ mutationFn: projectResourceApi.download, onError: (error) => toast.error(error.message) })
    const rows = (query.data ?? [])
        .filter(
            (record) =>
                (!selectedId || record.id === selectedId) &&
                (record.title + ' ' + (record.fileName ?? '')).toLowerCase().includes(search.trim().toLowerCase()),
        )
        .map((record) => ({ ...record, name: record.title }))
    const view = actions.panel?.kind === 'view' ? actions.panel.record : null

    return (
        <section className="grid gap-5">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{section.title}</h1>
                    {project.data && (
                        <Link
                            className="mt-2 inline-block text-sm text-primary underline-offset-4 hover:underline"
                            to="/projects/$projectId"
                            params={{ projectId }}
                        >
                            {project.data.name}
                        </Link>
                    )}
                </div>
                {hasModulePermission(user, 'projects', 'create') && !selectedId && (
                    <Button onClick={() => actions.setPanel({ kind: 'add' })}>
                        <Plus aria-hidden="true" /> Add {section.singular.toLowerCase()}
                    </Button>
                )}
            </header>

            {!selectedId && (
                <Input
                    className="max-w-sm"
                    aria-label={'Search ' + section.title}
                    placeholder="Search by name"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                />
            )}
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
                    {rows.map((record) => (
                        <Card key={record.id}>
                            <CardContent className="flex flex-wrap items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <h2 className="wrap-break-word font-semibold">{record.title}</h2>
                                    {record.fileName && <p className="wrap-break-word text-sm text-muted-foreground">{record.fileName}</p>}
                                    {record.capturedOn && (
                                        <time className="text-sm text-muted-foreground" dateTime={record.capturedOn}>
                                            {record.capturedOn}
                                        </time>
                                    )}
                                </div>
                                <RecordActions
                                    record={record}
                                    actions={actions}
                                    canEdit={hasModulePermission(user, 'projects', 'update')}
                                    canDelete={hasModulePermission(user, 'projects', 'delete')}
                                />
                            </CardContent>
                        </Card>
                    ))}
                    {!rows.length && (
                        <p className="text-muted-foreground">
                            {selectedId ? 'Scan not found.' : search ? 'No matching results.' : section.empty}
                        </p>
                    )}
                </div>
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
                        {view.fileType?.startsWith('image/') && <ResourcePreview resource={view} />}
                        {view.description && <p className="whitespace-pre-wrap">{view.description}</p>}
                        {view.capturedOn && <p className="text-sm text-muted-foreground">Capture date: {view.capturedOn}</p>}
                        {view.sourceUrl && (
                            <Button variant="outline" asChild>
                                <a href={view.sourceUrl} target="_blank" rel="noopener noreferrer">
                                    Open scan <ExternalLink />
                                </a>
                            </Button>
                        )}
                        {view.fileName && (
                            <Button variant="outline" disabled={download.isPending} onClick={() => download.mutate(view)}>
                                <Download /> Download {kind === 'documents' ? 'document' : 'image'}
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
        </section>
    )
}
