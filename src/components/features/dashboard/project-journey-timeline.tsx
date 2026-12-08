import { FileCheck2, Ruler, ScanLine } from 'lucide-react'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { ProjectUpdate } from '@/types/dashboard'

export function ProjectJourneyTimeline({ updates }: { updates: ProjectUpdate[] }) {
    return (
        <section aria-labelledby="project-journey-title" className="rounded-2xl border border-border/60 bg-card p-5 shadow-sm sm:p-6">
            {updates.length ? (
                <div className="relative">
                    <div
                        aria-hidden="true"
                        className="absolute bottom-4 left-[15px] top-4 w-px bg-border md:left-1/2 md:-translate-x-1/2"
                    />
                    <StaggerContainer className="flex flex-col gap-5 md:gap-7">
                        {updates.map((update, index) => {
                            const placeOnRight = index % 2 === 0
                            const Icon = update.kind === 'scan' ? ScanLine : update.kind === 'document' ? FileCheck2 : Ruler
                            const kindLabel = update.kind === 'scan' ? '3D scan' : update.kind === 'document' ? 'Document' : 'Measurement'

                            return (
                                <StaggerItem key={update.id}>
                                    <div className="grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 md:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] md:gap-x-5">
                                        <div className="relative z-10 col-start-1 row-start-1 flex justify-center md:col-start-2">
                                            <span className="mt-5 flex size-8 items-center justify-center rounded-full border border-border bg-background text-primary shadow-xs">
                                                <Icon className="size-4" />
                                            </span>
                                            <Badge
                                                variant="secondary"
                                                className={`absolute top-5 hidden -translate-y-1/2 whitespace-nowrap md:flex ${placeOnRight ? 'right-full mr-2' : 'left-full ml-2'}`}
                                            >
                                                <time>{update.date}</time>
                                            </Badge>
                                        </div>
                                        <Card
                                            className={`col-start-2 row-start-1 overflow-hidden rounded-xl border-border/60 bg-background shadow-xs transition-shadow hover:shadow-sm md:row-start-1 ${placeOnRight ? 'md:col-start-3' : 'md:col-start-1'}`}
                                        >
                                            <CardHeader className="flex flex-row items-start justify-between gap-3 p-4 pb-2">
                                                <div className="min-w-0">
                                                    <div className="mb-2 md:hidden">
                                                        <Badge variant="secondary" className="text-xs">
                                                            <time>{update.date}</time>
                                                        </Badge>
                                                    </div>
                                                    <CardTitle className="text-base leading-6">{update.title}</CardTitle>
                                                </div>
                                                <Badge variant="outline" className="hidden shrink-0 text-muted-foreground sm:inline-flex">
                                                    {kindLabel}
                                                </Badge>
                                            </CardHeader>
                                            <CardContent className="px-4 pb-4 pt-0">
                                                <p className="text-sm leading-6 text-muted-foreground">{update.detail}</p>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </StaggerItem>
                            )
                        })}
                    </StaggerContainer>
                </div>
            ) : (
                <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center">
                    <p className="font-medium text-foreground">Your project timeline starts here</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        New scans, files, and measurements will appear as the team shares updates.
                    </p>
                </div>
            )}
        </section>
    )
}
