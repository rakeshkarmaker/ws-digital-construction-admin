import { useObjectUrl } from './project-media-preview'
import { EntryImages } from './entry-images'
import { useRef, useState } from 'react'
import { ImagePlus, X, MessageSquareText, NotebookPen, Pencil, Send, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { TrashConfirm } from '@/components/shared/dialogs'
import type { ProjectEntry, EntryDraft } from '@/types/project'

export type ProjectDocumentationUIProps = {
    entries: ProjectEntry[]
    loading: boolean
    error?: string
    retry: () => void
    author: string
    busy: boolean
    post?: (draft: EntryDraft) => Promise<void>
    update?: (id: string, draft: EntryDraft) => Promise<void>
    remove?: (id: string) => void
}

const timestamp = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function Author({ name }: { name: string | null }) {
    return (
        <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary"
        >
            {name ? (
                name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((word) => word[0])
                    .join('')
                    .toUpperCase()
            ) : (
                <NotebookPen className="size-5" />
            )}
        </span>
    )
}

function LocalPreview({ file, remove, busy }: { file: File; remove: () => void; busy: boolean }) {
    const url = useObjectUrl(file)
    return (
        <div className="relative size-28 rounded-xl bg-muted">
            {url && <img className="size-full rounded-xl object-cover" src={url} alt={file.name} />}
            <Button
                type="button"
                size="icon"
                variant="secondary"
                className="absolute right-1 top-1 rounded-full bg-card shadow-sm"
                aria-label={'Remove ' + file.name}
                disabled={busy}
                onClick={remove}
            >
                <X />
            </Button>
        </div>
    )
}

const formats = ['image/jpeg', 'image/png', 'image/avif', 'image/webp', 'image/gif']

function Composer({
    entry,
    submit,
    busy,
    cancel,
}: {
    entry?: ProjectEntry
    submit: (draft: EntryDraft) => Promise<void>
    busy: boolean
    cancel?: () => void
}) {
    const initial = entry?.body ?? ''
    const [body, setBody] = useState(initial)
    const [images, setImages] = useState<File[]>([])
    const [removeImages, setRemoved] = useState<string[]>([])
    const [error, setError] = useState('')
    const picker = useRef<HTMLInputElement>(null)
    const retained = (entry?.images ?? []).filter((image) => !removeImages.includes(image.id))
    const total = retained.length + images.length
    const changed = body.trim() !== initial || images.length > 0 || removeImages.length > 0
    const disabled = busy || !changed || (!body.trim() && !total)

    function add(files: File[]) {
        if (!files.length) return
        if (total + files.length > 6) return setError('Each entry can have up to six images.')
        if (files.some((file) => !formats.includes(file.type) || !file.size || file.size > 5 * 1024 * 1024))
            return setError('Choose JPEG, PNG, WebP, AVIF or GIF images up to 5 MB each.')
        setImages((prev) => [...prev, ...files])
        setError('')
    }

    return (
        <form
            className="min-w-0 flex-1 space-y-3"
            onSubmit={async (event) => {
                event.preventDefault()
                if (disabled) return
                setError('')
                try {
                    await submit({ body: body.trim(), images, removeImages })
                    setBody('')
                    setImages([])
                    setRemoved([])
                } catch (err) {
                    setError(err instanceof Error ? err.message : 'Could not save this entry. Please try again.')
                }
            }}
        >
            <Textarea
                aria-label={cancel ? 'Edit entry' : 'New documentation entry'}
                placeholder="Write a project update or attach images..."
                className="min-h-24 max-h-72 resize-y bg-background p-3 leading-6"
                rows={3}
                maxLength={10000}
                value={body}
                disabled={busy}
                onChange={(e) => setBody(e.target.value)}
                onPaste={(event) => {
                    if (event.clipboardData.files.length) {
                        event.preventDefault()
                        add(Array.from(event.clipboardData.files))
                    }
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) e.currentTarget.form?.requestSubmit()
                }}
            />
            {entry && (
                <EntryImages
                    entry={{ ...entry, images: retained }}
                    busy={busy}
                    remove={(id) => {
                        setRemoved((prev) => [...prev, id])
                        setError('')
                    }}
                />
            )}
            {images.length > 0 && (
                <div className="flex flex-wrap gap-2.5">
                    {images.map((file, i) => (
                        <LocalPreview
                            file={file}
                            key={file.name + '-' + i}
                            busy={busy}
                            remove={() => {
                                setImages((prev) => prev.filter((_, index) => index !== i))
                                setError('')
                            }}
                        />
                    ))}
                </div>
            )}
            {removeImages.length > 0 && (
                <p className="text-sm text-muted-foreground">{removeImages.length} marked for removal. Cancel to restore.</p>
            )}
            {error && (
                <p role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
            <input
                type="file"
                ref={picker}
                multiple
                hidden
                disabled={busy}
                accept={formats.join(',')}
                onChange={(event) => {
                    add(Array.from(event.target.files ?? []))
                    event.target.value = ''
                }}
            />
            <div className="flex flex-wrap items-center justify-end gap-2">
                <div className="mr-auto flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        className="h-10"
                        disabled={busy || total >= 6}
                        onClick={() => picker.current?.click()}
                    >
                        <ImagePlus /> Add images
                    </Button>
                    <span className="text-xs text-muted-foreground">{total} / 6 images &middot; 5 MB each</span>
                </div>
                {body.length > 9000 && <span className="text-xs text-muted-foreground">{body.length} / 10,000</span>}
                {cancel && (
                    <Button type="button" variant="ghost" disabled={busy} onClick={cancel}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" className="h-10 px-4" disabled={disabled}>
                    {!cancel && <Send />}
                    {busy ? 'Saving...' : cancel ? 'Save changes' : 'Post update'}
                </Button>
            </div>
        </form>
    )
}
export function ProjectDocumentationUI({
    entries,
    loading,
    error,
    retry,
    author,
    busy,
    post,
    update,
    remove,
}: ProjectDocumentationUIProps) {
    const [editing, setEditing] = useState<string>()
    const [limit, setLimit] = useState(20)
    return (
        <section className="w-full min-w-0 space-y-5 pb-10">
            <header className="flex items-center gap-3">
                <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Project Documentation</h1>
                {!loading && !error && (
                    <span aria-live="polite" className="rounded-full bg-primary/10 px-2.5 py-1 text-sm font-semibold text-primary">
                        {entries.length}
                        <span className="sr-only"> entries</span>
                    </span>
                )}
            </header>
            {post && !loading && !error && (
                <div className="flex items-start gap-3 rounded-xl border bg-card p-4 sm:p-5">
                    <span className="hidden sm:block">
                        <Author name={author} />
                    </span>
                    <Composer submit={post} busy={busy} />
                </div>
            )}
            {loading ? (
                <div role="status" className="rounded-xl bg-card p-8 text-center text-muted-foreground">
                    Loading entries...
                </div>
            ) : error ? (
                <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border bg-card p-5">
                    {error}
                    <Button variant="outline" onClick={retry}>
                        Retry
                    </Button>
                </div>
            ) : !entries.length ? (
                <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed px-4 py-16 text-center">
                    <MessageSquareText className="mb-2 size-8 text-muted-foreground" />
                    <h2 className="font-semibold">No project updates yet</h2>
                    <p className="text-sm text-muted-foreground">Updates from the project team will appear here.</p>
                </div>
            ) : (
                <>
                    <ol className="divide-y rounded-xl border bg-card">
                        {entries.slice(0, limit).map((entry) => (
                            <li key={entry.id} className="flex gap-3 p-4 sm:gap-4 sm:p-6">
                                <Author name={entry.authorName} />
                                <article className="min-w-0 flex-1 space-y-3">
                                    <header className="flex flex-wrap items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <h2 className="font-semibold wrap-anywhere">{entry.authorName || 'Imported note'}</h2>
                                            <time className="text-xs text-muted-foreground" dateTime={entry.createdAt}>
                                                {timestamp.format(new Date(entry.createdAt))}
                                            </time>
                                        </div>
                                        {editing !== entry.id && (
                                            <div className="flex gap-1">
                                                {update && (
                                                    <Button
                                                        aria-label="Edit entry"
                                                        variant="ghost"
                                                        size="icon"
                                                        className="size-10"
                                                        disabled={busy || !!editing}
                                                        onClick={() => setEditing(entry.id)}
                                                    >
                                                        <Pencil />
                                                    </Button>
                                                )}
                                                {remove && (
                                                    <TrashConfirm
                                                        title="Delete this entry?"
                                                        description="Permanently remove the entry from"
                                                        name={timestamp.format(new Date(entry.createdAt))}
                                                        onConfirm={() => remove(entry.id)}
                                                    >
                                                        <Button
                                                            aria-label="Delete entry"
                                                            variant="ghost"
                                                            size="icon"
                                                            className="size-10 hover:text-destructive"
                                                            disabled={busy || !!editing}
                                                        >
                                                            <Trash2 />
                                                        </Button>
                                                    </TrashConfirm>
                                                )}
                                            </div>
                                        )}
                                    </header>
                                    {editing === entry.id && update ? (
                                        <Composer
                                            entry={entry}
                                            busy={busy}
                                            cancel={() => setEditing(undefined)}
                                            submit={async (draft) => {
                                                await update(entry.id, draft)
                                                setEditing(undefined)
                                            }}
                                        />
                                    ) : (
                                        <>
                                            {entry.body && (
                                                <p className="whitespace-pre-wrap wrap-anywhere text-[15px] leading-6">{entry.body}</p>
                                            )}
                                            <EntryImages entry={entry} />
                                        </>
                                    )}
                                    {entry.editorName && (
                                        <p className="text-xs wrap-anywhere text-muted-foreground">
                                            Edited by {entry.editorName} on{' '}
                                            <time dateTime={entry.updatedAt}>{timestamp.format(new Date(entry.updatedAt))}</time>
                                        </p>
                                    )}
                                </article>
                            </li>
                        ))}
                    </ol>
                    {entries.length > limit && (
                        <Button className="w-full" variant="outline" onClick={() => setLimit((n) => n + 20)}>
                            Show older entries
                        </Button>
                    )}
                </>
            )}
        </section>
    )
}
