import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import {
    ArrowDownUp,
    Box,
    CalendarDays,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Copy,
    Download,
    Ellipsis,
    ExternalLink,
    Images,
    LayoutGrid,
    List,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogClose, DialogContent, DialogTitle } from '@/components/ui/dialog'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MediaPreview } from './project-media-preview'
import type { ProjectResource } from '@/types/project-resource'

type Item = ProjectResource & { name: string }
type Commands = {
    edit?: (item: Item) => void
    remove?: (item: Item) => void
    download: (item: Item) => void
    downloading?: string
}

type Props = Commands & {
    projectId: string
    kind: 'scans' | 'photos'
    items: Item[]
    selectedId?: string
    add?: () => void
    loading: boolean
    error?: string
    retry: () => void
}

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const monthFormat = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const date = (value: string) => dateFormat.format(new Date(value))
const taken = (item: Item) => item.capturedOn || item.createdAt.slice(0, 10)
const size = (bytes: number | null) =>
    !bytes ? '—' : bytes >= 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.ceil(bytes / 1024) + ' KB'
const pageSize = 12
const grid = 'grid grid-cols-1 gap-5 @min-[31rem]:grid-cols-2 @min-[52rem]:grid-cols-3 @min-[80rem]:grid-cols-4'

function host(item: Item) {
    return item.sourceUrl && URL.canParse(item.sourceUrl) ? new URL(item.sourceUrl).hostname : ''
}

async function copyLink(url: string) {
    try {
        await navigator.clipboard.writeText(url)
        toast.success('Scan link copied')
    } catch {
        toast.error('Could not copy the link. Open the scan to copy its address.')
    }
}

function Menu({ item, commands }: { item: Item; commands: Commands }) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-11 cursor-pointer" aria-label={'Actions for ' + item.title}>
                    <Ellipsis className="size-5" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 [&_[role=menuitem]]:min-h-10">
                {commands.edit && (
                    <DropdownMenuItem onSelect={() => commands.edit?.(item)}>
                        <Pencil /> Edit {item.kind === 'photos' ? 'photo' : 'scan'}
                    </DropdownMenuItem>
                )}
                {item.sourceUrl && (
                    <DropdownMenuItem asChild>
                        <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink /> Open scan
                        </a>
                    </DropdownMenuItem>
                )}
                {item.sourceUrl && (
                    <DropdownMenuItem onSelect={() => void copyLink(item.sourceUrl!)}>
                        <Copy /> Copy scan link
                    </DropdownMenuItem>
                )}
                {item.fileName && (
                    <DropdownMenuItem disabled={commands.downloading === item.id} onSelect={() => commands.download(item)}>
                        <Download /> Download {item.kind === 'photos' ? 'photo' : 'preview'}
                    </DropdownMenuItem>
                )}
                {commands.remove && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onSelect={() => commands.remove?.(item)}>
                            <Trash2 /> Delete
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

function OpenScan({ item, primary = false }: { item: Item; primary?: boolean }) {
    return item.sourceUrl ? (
        <Button asChild variant={primary ? 'default' : 'outline'} className={primary ? 'h-10 px-3' : 'h-10 bg-card px-3'}>
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                Open scan <ExternalLink />
            </a>
        </Button>
    ) : null
}

function ScanDetail({ item, commands }: { item: Item; commands: Commands }) {
    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-4">
                <h1 className="min-w-0 text-2xl font-bold tracking-tight wrap-anywhere sm:text-3xl">{item.title}</h1>
                <div className="flex items-center gap-2">
                    {commands.edit && (
                        <Button variant="outline" className="h-10" onClick={() => commands.edit?.(item)}>
                            <Pencil /> Edit scan
                        </Button>
                    )}
                    <OpenScan item={item} primary />
                    <Menu item={item} commands={commands} />
                </div>
            </header>
            <div className="grid gap-5 @min-[48rem]:grid-cols-[minmax(0,1.8fr)_minmax(17rem,1fr)]">
                <div className="relative grid min-h-60 place-items-center overflow-hidden rounded-xl border bg-muted">
                    <MediaPreview item={item} full />
                </div>
                <div className="min-w-0 rounded-xl border bg-card p-5">
                    <h2 className="text-lg font-semibold">Scan details</h2>
                    <dl className="mt-3 divide-y text-sm">
                        {Object.entries({
                            'Capture date': item.capturedOn ? date(item.capturedOn) : 'Not recorded',
                            Added: date(item.createdAt),
                            'Last updated': date(item.updatedAt),
                            Source: host(item),
                            Preview: item.fileName ? size(item.fileSize) : 'Not provided',
                        }).map(([label, value]) => (
                            <div className="flex justify-between gap-4 py-3" key={label}>
                                <dt className="shrink-0 text-muted-foreground">{label}</dt>
                                <dd className="text-right font-medium wrap-anywhere">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    {item.sourceUrl && (
                        <Button variant="outline" className="mt-4 h-11 w-full" onClick={() => void copyLink(item.sourceUrl!)}>
                            <Copy /> Copy scan link
                        </Button>
                    )}
                </div>
            </div>
            {item.description && (
                <section className="space-y-2">
                    <h2 className="font-semibold">Description</h2>
                    <p className="max-w-prose whitespace-pre-wrap wrap-anywhere text-muted-foreground">{item.description}</p>
                </section>
            )}
        </div>
    )
}

function Filter({
    label,
    value,
    set,
    children,
    icon,
}: {
    label: string
    value: string
    set: (value: string) => void
    children: ReactNode
    icon: ReactNode
}) {
    return (
        <label className="relative flex h-11 min-w-0 items-center rounded-lg border border-input bg-card focus-within:ring-2 focus-within:ring-ring">
            <span className="pointer-events-none absolute left-3 hidden text-muted-foreground @min-[42rem]:block">{icon}</span>
            <select
                value={value}
                onChange={(event) => set(event.target.value)}
                aria-label={label}
                className="h-full w-full cursor-pointer appearance-none truncate rounded-lg bg-card pl-3 pr-8 text-sm font-medium outline-none @min-[42rem]:pl-9"
            >
                {children}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 size-4 text-muted-foreground" />
        </label>
    )
}

export function ProjectMedia({ projectId, items, kind, add, selectedId, loading, error, retry, ...commands }: Props) {
    const photo = kind === 'photos'
    const [gallery, setGallery] = useState(photo)
    const [search, setSearch] = useState('')
    const [month, setMonth] = useState('')
    const [sort, setSort] = useState('newest')
    const [page, setPage] = useState(0)
    const [viewer, setViewer] = useState<string>()
    const opener = useRef<HTMLButtonElement | null>(null)
    const heading = useRef<HTMLHeadingElement>(null)
    const term = search.toLowerCase().trim()
    const months = [...new Set([...items.map((item) => taken(item).slice(0, 7)), month].filter(Boolean))].sort().reverse()
    const results = items
        .filter(
            (item) =>
                taken(item).startsWith(month) &&
                [item.title, item.fileName, item.description, item.sourceUrl].some((value) => value?.toLowerCase().includes(term)),
        )
        .sort((a, b) =>
            sort === 'title'
                ? a.title.localeCompare(b.title, undefined, { numeric: true })
                : (sort === 'oldest' ? 1 : -1) * (taken(a).localeCompare(taken(b)) || a.createdAt.localeCompare(b.createdAt)),
        )
    const start = Math.min(page, Math.max(0, Math.ceil(results.length / pageSize) - 1)) * pageSize
    const current = results.slice(start, start + pageSize)
    const index = results.findIndex((item) => item.id === viewer)
    const active = results[index]
    const selected = items.find((item) => item.id === selectedId)
    const noun = photo ? 'photo' : 'scan'
    const Icon = photo ? Images : Box

    function changePage(offset: number) {
        setPage(start / pageSize + offset)
        heading.current?.focus()
        heading.current?.scrollIntoView({ block: 'start' })
    }
    function move(offset: number) {
        const next = results[index + offset]
        if (next) setViewer(next.id)
    }
    const feedback = loading ? (
        <div className={gallery ? grid : 'grid gap-2'} role="status">
            <span className="sr-only">Loading {kind}</span>
            {Array.from({ length: 6 }, (_, i) => (
                <div key={i} className={'rounded-xl bg-secondary motion-safe:animate-pulse ' + (gallery ? 'aspect-[3/2]' : 'h-20')} />
            ))}
        </div>
    ) : error ? (
        <div role="alert" className="flex flex-wrap items-center gap-4 rounded-xl border p-5">
            {error}
            <Button variant="outline" onClick={retry}>
                Retry
            </Button>
        </div>
    ) : null

    if (selectedId)
        return (
            <section className="@container min-w-0">
                {feedback ??
                    (selected ? (
                        <ScanDetail item={selected} commands={commands} />
                    ) : (
                        <div className="space-y-4">
                            <h1 className="text-xl font-semibold">Scan unavailable</h1>
                            <Link to="/projects/$projectId/scans" params={{ projectId }}>
                                Back to scans
                            </Link>
                        </div>
                    ))}
            </section>
        )

    return (
        <section className="@container min-w-0 space-y-5 pb-8">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <h1
                        ref={heading}
                        tabIndex={-1}
                        className="scroll-mt-28 text-xl font-bold tracking-tight outline-none @min-[24rem]:text-2xl @min-[38rem]:text-3xl"
                    >
                        {photo ? 'Progress Photos' : '3D Scans'}
                    </h1>
                    {!loading && !error && (
                        <span
                            aria-live="polite"
                            className="rounded-full bg-primary/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-primary"
                        >
                            {results.length}
                            <span className="sr-only"> {kind}</span>
                        </span>
                    )}
                </div>
                {add && (
                    <Button className="h-11 px-4" aria-label={'Add ' + noun} onClick={add}>
                        <Plus /> Add<span className="sr-only @min-[24rem]:not-sr-only">{noun}</span>
                    </Button>
                )}
            </header>
            <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative min-w-0 flex-[1_1_calc(100%-7rem)] @min-[42rem]:flex-[1_1_12rem]">
                    <Search className="pointer-events-none absolute left-3 top-3.5 size-4 text-muted-foreground" />
                    <Input
                        type="search"
                        className="h-11 bg-card pl-9 dark:bg-card"
                        aria-label={'Search ' + kind}
                        placeholder={'Search ' + kind}
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value)
                            setPage(0)
                        }}
                    />
                </div>
                <div className="order-last grid min-w-0 flex-[1_1_100%] grid-cols-2 @min-[42rem]:order-none gap-2 @min-[42rem]:flex-none @min-[42rem]:grid-cols-[11rem_10rem]">
                    <Filter
                        label="Filter by month"
                        value={month}
                        set={(v) => {
                            setMonth(v)
                            setPage(0)
                        }}
                        icon={<CalendarDays className="size-4" />}
                    >
                        <option value="">All months</option>
                        {months.map((m) => (
                            <option key={m} value={m}>
                                {monthFormat.format(new Date(m + '-01'))}
                            </option>
                        ))}
                    </Filter>
                    <Filter
                        label={'Sort ' + kind}
                        value={sort}
                        set={(v) => {
                            setSort(v)
                            setPage(0)
                        }}
                        icon={<ArrowDownUp className="size-4" />}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="title">Title A–Z</option>
                    </Filter>
                </div>
                <div role="group" aria-label="Display mode" className="flex rounded-lg border bg-card p-0.5 ">
                    {(
                        [
                            [true, LayoutGrid, 'Grid'],
                            [false, List, 'List'],
                        ] as const
                    ).map(([enabled, Glyph, label]) => (
                        <Button
                            key={label}
                            size="icon"
                            variant="ghost"
                            className="size-10 cursor-pointer rounded-md text-muted-foreground aria-pressed:bg-primary/10 aria-pressed:text-primary"
                            aria-label={label + ' view'}
                            title={label + ' view'}
                            aria-pressed={gallery === enabled}
                            onClick={() => setGallery(enabled)}
                        >
                            <Glyph className="size-[18px]" />
                        </Button>
                    ))}
                </div>
            </div>
            {feedback ??
                (!current.length ? (
                    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed bg-card py-20 px-5 text-center">
                        <Icon className="mb-1 size-9 text-muted-foreground" />
                        <h2 className="text-lg font-semibold">{items.length ? 'No matching ' + kind : 'No ' + kind + ' yet'}</h2>
                        {items.length || month || term ? (
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setMonth('')
                                    setSearch('')
                                    setPage(0)
                                }}
                            >
                                Clear filters
                            </Button>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                {add
                                    ? photo
                                        ? 'Add a site photo to start tracking progress.'
                                        : 'Add a scan link to share a 3D walkthrough.'
                                    : 'Project ' + kind + ' will appear here.'}
                            </p>
                        )}
                    </div>
                ) : (
                    <div className={gallery ? grid : 'overflow-hidden rounded-xl border bg-card'}>
                        {!gallery && (
                            <div className="hidden grid-cols-[minmax(0,1fr)_9rem_10rem_10rem] gap-4 border-b bg-muted px-5 py-3 text-xs font-semibold text-muted-foreground @min-[48rem]:grid">
                                <span>{photo ? 'Photo' : 'Scan'}</span>
                                <span>Capture date</span>
                                <span>{photo ? 'File size' : 'Source'}</span>
                                <span className="text-right">Actions</span>
                            </div>
                        )}
                        {current.map((item) => {
                            const main = (
                                <>
                                    <span
                                        className={
                                            gallery
                                                ? 'relative grid aspect-[3/2] place-items-center overflow-hidden bg-muted'
                                                : 'relative grid h-14 w-20 shrink-0 place-items-center overflow-hidden rounded-lg bg-muted'
                                        }
                                    >
                                        <MediaPreview item={item} />
                                    </span>
                                    <span className={gallery ? 'block min-w-0 px-4 pt-3 pr-14' : 'block min-w-0'}>
                                        <span
                                            className={
                                                gallery
                                                    ? 'block truncate font-semibold group-hover:text-primary'
                                                    : 'line-clamp-2 font-semibold wrap-anywhere group-hover:text-primary'
                                            }
                                        >
                                            {item.title}
                                        </span>
                                        <span
                                            className={
                                                'mt-1 block truncate text-xs text-muted-foreground ' +
                                                (gallery ? '' : '@min-[48rem]:hidden')
                                            }
                                        >
                                            {item.capturedOn ? date(item.capturedOn) : 'Added ' + date(item.createdAt)}
                                            <span className={gallery || photo ? '' : 'hidden @min-[32rem]:inline'}>
                                                {' '}
                                                &middot; {photo ? size(item.fileSize) : host(item)}
                                            </span>
                                        </span>
                                        {!gallery && (
                                            <span className="mt-1 hidden truncate text-sm text-muted-foreground @min-[48rem]:block">
                                                {item.description || item.fileName || item.sourceUrl}
                                            </span>
                                        )}
                                    </span>
                                </>
                            )
                            const cls =
                                'group min-w-0 text-left cursor-pointer outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-ring ' +
                                (gallery ? 'block w-full pb-4' : 'flex flex-1 items-center gap-3')
                            return (
                                <article
                                    key={item.id}
                                    className={
                                        gallery
                                            ? 'relative min-w-0 overflow-hidden rounded-xl border bg-card'
                                            : 'flex flex-wrap items-center gap-3 border-b p-3 last:border-0 @min-[48rem]:grid @min-[48rem]:grid-cols-[minmax(0,1fr)_9rem_10rem_10rem] @min-[48rem]:gap-4 @min-[48rem]:px-5'
                                    }
                                >
                                    {photo ? (
                                        <button
                                            type="button"
                                            className={cls}
                                            aria-label={'View ' + item.title}
                                            onClick={(e) => {
                                                opener.current = e.currentTarget
                                                setViewer(item.id)
                                            }}
                                        >
                                            {main}
                                        </button>
                                    ) : (
                                        <Link
                                            className={cls}
                                            to="/projects/$projectId/scans/$scanId"
                                            params={{ projectId: item.projectId, scanId: item.id }}
                                        >
                                            {main}
                                        </Link>
                                    )}
                                    {!gallery && (
                                        <>
                                            <span className="hidden text-sm tabular-nums @min-[48rem]:block">
                                                {item.capturedOn ? date(item.capturedOn) : 'Not recorded'}
                                            </span>
                                            <span className="hidden truncate text-sm text-muted-foreground @min-[48rem]:block">
                                                {photo ? size(item.fileSize) : host(item)}
                                            </span>
                                        </>
                                    )}
                                    <div className={gallery ? 'absolute right-2 bottom-3' : 'flex items-center justify-end gap-1'}>
                                        {!gallery && !photo && (
                                            <span className="hidden @min-[38rem]:block">
                                                <OpenScan item={item} />
                                            </span>
                                        )}
                                        {!gallery && photo && (
                                            <Button
                                                className="hidden size-11 @min-[38rem]:inline-flex"
                                                size="icon"
                                                variant="ghost"
                                                aria-label={'Download ' + item.title}
                                                disabled={commands.downloading === item.id}
                                                onClick={() => commands.download(item)}
                                            >
                                                <Download />
                                            </Button>
                                        )}
                                        <Menu item={item} commands={commands} />
                                    </div>
                                </article>
                            )
                        })}
                    </div>
                ))}
            {!feedback && results.length > pageSize && (
                <nav aria-label={'Browse ' + kind} className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <span>
                        {start + 1}–{start + current.length} of {results.length}
                    </span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            className="size-11"
                            aria-label="Previous page"
                            disabled={!start}
                            onClick={() => changePage(-1)}
                        >
                            <ChevronLeft />
                        </Button>
                        <Button
                            variant="outline"
                            className="size-11"
                            aria-label="Next page"
                            disabled={start + pageSize >= results.length}
                            onClick={() => changePage(1)}
                        >
                            <ChevronRight />
                        </Button>
                    </div>
                </nav>
            )}
            <Dialog
                open={!!active}
                onOpenChange={(open) => {
                    if (!open) setViewer(undefined)
                }}
            >
                {active && (
                    <DialogContent
                        className="grid-cols-1 gap-0 p-0 sm:max-w-[min(92vw,66rem)]"
                        showCloseButton={false}
                        aria-describedby={undefined}
                        onCloseAutoFocus={(e) => {
                            e.preventDefault()
                            opener.current?.focus()
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowLeft') move(-1)
                            if (event.key === 'ArrowRight') move(1)
                        }}
                    >
                        <div className="flex items-center justify-between p-2">
                            <div className="flex items-center gap-1">
                                <Button
                                    variant="ghost"
                                    className="size-11 aria-disabled:opacity-40"
                                    aria-label="Previous photo"
                                    aria-disabled={!index}
                                    onClick={() => move(-1)}
                                >
                                    <ChevronLeft />
                                </Button>
                                <span aria-live="polite" className="tabular-nums">
                                    {index + 1} of {results.length}
                                </span>
                                <Button
                                    variant="ghost"
                                    className="size-11 aria-disabled:opacity-40"
                                    aria-label="Next photo"
                                    aria-disabled={index === results.length - 1}
                                    onClick={() => move(1)}
                                >
                                    <ChevronRight />
                                </Button>
                            </div>
                            <div className="flex">
                                <Button
                                    variant="ghost"
                                    className="size-11"
                                    disabled={commands.downloading === active.id}
                                    aria-label="Download photo"
                                    onClick={() => commands.download(active)}
                                >
                                    <Download />
                                </Button>
                                <DialogClose asChild>
                                    <Button variant="ghost" className="size-11" aria-label="Close viewer">
                                        <X />
                                    </Button>
                                </DialogClose>
                            </div>
                        </div>
                        <div className="relative grid min-h-40 place-items-center bg-muted">
                            <MediaPreview key={active.id} item={active} full />
                        </div>
                        <div className="space-y-2 p-5 wrap-anywhere">
                            <DialogTitle>{active.title}</DialogTitle>
                            <p className="text-sm text-muted-foreground">
                                {active.capturedOn ? 'Captured ' : 'Added '}
                                {date(taken(active))} · {active.fileName} · {size(active.fileSize)}
                            </p>
                            {active.description && <p className="whitespace-pre-wrap">{active.description}</p>}
                        </div>
                    </DialogContent>
                )}
            </Dialog>
        </section>
    )
}
