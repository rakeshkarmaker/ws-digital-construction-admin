import { useEffect, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Box, ImageOff } from 'lucide-react'
import { projectFileOptions } from '@/api/project-resources'
import type { ProjectResource } from '@/types/project-resource'
import { Button } from '@/components/ui/button'

export function useObjectUrl(blob: Blob | undefined) {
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

export function MediaPreview({ item, full = false }: { item: ProjectResource; full?: boolean }) {
    const frame = useRef<HTMLSpanElement>(null)
    const [visible, setVisible] = useState(full)
    useEffect(() => {
        if (full || !frame.current) return
        const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: '300px' })
        observer.observe(frame.current)
        return () => observer.disconnect()
    }, [full])
    if (!item.fileName)
        return (
            <span className="grid place-items-center gap-2 text-primary">
                <Box aria-hidden className={full ? 'size-14' : 'size-7'} />
                {full && <span className="text-sm text-muted-foreground">No scan preview uploaded</span>}
            </span>
        )
    return (
        <span ref={frame} className={full ? 'w-full' : 'absolute inset-0'}>
            {visible && <ImageContent key={item.updatedAt} item={item} full={full} />}
        </span>
    )
}

function ImageContent({ item, full }: { item: ProjectResource; full: boolean }) {
    const [failed, setFailed] = useState(false)
    const media = useQuery(projectFileOptions(item))
    const url = useObjectUrl(media.data)
    if (media.isError || failed)
        return (
            <span className="absolute inset-0 grid place-items-center text-muted-foreground">
                {full ? (
                    <Button
                        variant="outline"
                        onClick={() => {
                            setFailed(false)
                            void media.refetch()
                        }}
                    >
                        Retry preview
                    </Button>
                ) : (
                    <ImageOff aria-label="Preview unavailable" />
                )}
            </span>
        )
    if (!url) return <span className="absolute inset-0 bg-secondary motion-safe:animate-pulse" role="status" aria-label="Loading preview" />
    return (
        <img
            src={url}
            alt={full ? item.title : ''}
            onError={() => setFailed(true)}
            className={
                full
                    ? 'max-h-[65dvh] w-full object-contain'
                    : 'size-full object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.035]'
            }
        />
    )
}
