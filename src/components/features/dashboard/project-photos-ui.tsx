import { ArrowRight, Images } from 'lucide-react'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import type { ProjectPhoto } from '@/types/dashboard'

export interface ProjectPhotosUIProps {
    projectId: string
    projectName?: string
    category?: string
    photos?: ProjectPhoto[]
    isLoading?: boolean
    selectedPhoto?: ProjectPhoto | null
    onViewPhoto: (photo: ProjectPhoto) => void
    onClosePhoto: () => void
}

export function ProjectPhotosUI({
    projectName,
    photos = [],
    isLoading = false,
    selectedPhoto,
    onViewPhoto,
    onClosePhoto,
}: ProjectPhotosUIProps) {
    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-7 overflow-hidden pb-10">
            <Skeleton loading={isLoading}>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
                    {photos.map((photo) => (
                        <StaggerItem key={photo.id}>
                            <Card className="group overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
                                <div className="relative h-[250px] overflow-hidden bg-muted">
                                    <img
                                        src={photo.image}
                                        alt={`${photo.level} progress photo`}
                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 via-transparent to-transparent" />
                                    <span className="absolute bottom-4 left-4 flex size-10 items-center justify-center rounded-xl bg-background/90 text-primary shadow-sm">
                                        <Images className="size-5" />
                                    </span>
                                </div>
                                <CardContent className="p-4">
                                    <h2 className="text-xl font-semibold tracking-tight text-foreground">{photo.level}</h2>
                                    <p className="mt-1 text-sm text-muted-foreground">{projectName ?? photo.projectName}</p>
                                    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3">
                                        <time className="text-sm text-muted-foreground">{photo.date}</time>
                                        <button
                                            type="button"
                                            onClick={() => onViewPhoto(photo)}
                                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
                                        >
                                            View Photo
                                            <ArrowRight className="size-4" />
                                        </button>
                                    </div>
                                </CardContent>
                            </Card>
                        </StaggerItem>
                    ))}
                    {!isLoading && photos.length === 0 && (
                        <p className="col-span-full py-16 text-center text-muted-foreground">No progress photos are available yet.</p>
                    )}
                </div>
            </Skeleton>

            <Dialog open={Boolean(selectedPhoto)} onOpenChange={(open) => !open && onClosePhoto()}>
                <DialogContent className="max-w-5xl overflow-hidden p-0">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle>
                            {selectedPhoto?.level} · {projectName} progress photo
                        </DialogTitle>
                    </DialogHeader>
                    {selectedPhoto && (
                        <div className="px-6 pb-6">
                            <img
                                src={selectedPhoto.image}
                                alt={`${selectedPhoto.level} progress photo`}
                                className="max-h-[70vh] w-full rounded-xl object-cover"
                            />
                            <p className="mt-3 text-sm text-muted-foreground">Captured {selectedPhoto.date}</p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </StaggerContainer>
    )
}
