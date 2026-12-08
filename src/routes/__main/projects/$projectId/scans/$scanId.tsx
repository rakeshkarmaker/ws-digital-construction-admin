import { useState } from 'react'
import { createFileRoute, notFound } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { CalendarDays, ExternalLink, MapPin, ScanLine } from 'lucide-react'
import { toast } from 'sonner'
import { dashboardApi } from '@/api/dashboard'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

export const Route = createFileRoute('/__main/projects/$projectId/scans/$scanId')({
    component: ScanDetailsRoute,
})

function ScanDetailsRoute() {
    const { projectId, scanId } = Route.useParams()
    const projectKey = Number(projectId)
    const scanKey = Number(scanId)
    const [tourOpen, setTourOpen] = useState(false)
    const { data: project, isLoading: projectLoading } = useQuery({
        queryKey: ['dashboard', 'project', projectKey],
        queryFn: () => dashboardApi.project(projectKey),
    })
    const { data: scans, isLoading: scansLoading } = useQuery({
        queryKey: ['dashboard', 'project', projectKey, 'scans'],
        queryFn: () => dashboardApi.scans(projectKey),
    })
    const scan = scans?.find((item) => item.id === scanKey)
    const loading = projectLoading || scansLoading

    if (!loading && (!project || !scan)) throw notFound()

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6 overflow-hidden pb-10">
            <header>
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">{scan?.level ?? 'Scan Details'}</h1>
                        <p className="mt-2 text-muted-foreground">{project?.category ?? 'Project scan'}</p>
                    </div>
                    {scan && (
                        <Badge variant="outline" className="border-success/20 bg-success/10 text-success">
                            Active
                        </Badge>
                    )}
                </div>
            </header>

            <Skeleton loading={loading}>
                {scan && project && (
                    <StaggerItem>
                        <Card className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                            <CardContent className="grid gap-6 p-4 md:grid-cols-[minmax(0,1.1fr)_minmax(320px,1fr)] md:p-7">
                                <button
                                    type="button"
                                    onClick={() => setTourOpen(true)}
                                    className="group relative min-h-[280px] overflow-hidden rounded-xl bg-muted text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <img
                                        src={scan.image}
                                        alt={`${scan.level} scan preview`}
                                        className="absolute inset-0 size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center bg-foreground/10 transition-colors group-hover:bg-foreground/20">
                                        <span className="flex size-14 items-center justify-center rounded-full bg-background/90 text-primary shadow-md">
                                            <ScanLine className="size-6" />
                                        </span>
                                    </span>
                                    <span className="sr-only">Open scan preview</span>
                                </button>
                                <div className="flex flex-col justify-between gap-6">
                                    <div className="overflow-hidden rounded-xl border border-border/60">
                                        <ScanFact label="Scan name" value={scan.level} />
                                        <ScanFact label="Project" value={scan.projectName} />
                                        <ScanFact label="Scan date" value="Jun 14, 2026" />
                                        <ScanFact label="Status" value="Active" />
                                        <ScanFact label="Location" value={project.location} />
                                    </div>
                                    <div className="grid gap-3 sm:grid-cols-2">
                                        <Button onClick={() => setTourOpen(true)} className="h-11 rounded-xl">
                                            View 3D Tour
                                        </Button>
                                        <Button
                                            variant="outline"
                                            className="h-11 rounded-xl"
                                            onClick={() => toast.info('Matterport link has not been added for this scan.')}
                                        >
                                            Matterport <ExternalLink data-icon="inline-end" />
                                        </Button>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <MapPin className="size-4 text-primary" />
                                        {project.location}
                                        <span className="mx-1 text-border">·</span>
                                        <CalendarDays className="size-4 text-primary" />
                                        Captured {scan.date}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </StaggerItem>
                )}
            </Skeleton>

            <Dialog open={tourOpen} onOpenChange={setTourOpen}>
                <DialogContent className="max-w-5xl overflow-hidden p-0">
                    <DialogHeader className="px-6 pt-6">
                        <DialogTitle>
                            {scan?.level} · {scan?.projectName} 3D tour preview
                        </DialogTitle>
                    </DialogHeader>
                    {scan && (
                        <div className="px-6 pb-6">
                            <img src={scan.image} alt={`${scan.level} 3D scan`} className="max-h-[70vh] w-full rounded-xl object-cover" />
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </StaggerContainer>
    )
}

function ScanFact({ label, value }: { label: string; value: string }) {
    const Icon = label === 'Location' ? MapPin : label === 'Scan date' ? CalendarDays : ScanLine
    return (
        <div className="flex items-center justify-between gap-4 border-b border-border/60 px-4 py-3.5 last:border-b-0 sm:px-5">
            <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" />
                {label}
            </span>
            <span className="text-right text-sm font-semibold text-foreground">{value}</span>
        </div>
    )
}
