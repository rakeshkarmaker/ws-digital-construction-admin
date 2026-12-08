import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, ScanLine } from 'lucide-react'
import { dashboardApi } from '@/api/dashboard'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const Route = createFileRoute('/__main/projects/$projectId/scans/')({
    component: ProjectScansRoute,
})

function ProjectScansRoute() {
    const { projectId } = Route.useParams()
    const id = Number(projectId)
    const { data: project, isLoading: projectLoading } = useQuery({
        queryKey: ['dashboard', 'project', id],
        queryFn: () => dashboardApi.project(id),
    })
    const { data: scans, isLoading: scansLoading } = useQuery({
        queryKey: ['dashboard', 'project', id, 'scans'],
        queryFn: () => dashboardApi.scans(id),
    })

    if (!projectLoading && !project) throw notFound()

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-7 overflow-hidden pb-10">
            <Skeleton loading={projectLoading || scansLoading}>
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 2xl:grid-cols-3">
                    {scans?.map((scan) => (
                        <StaggerItem key={scan.id}>
                            <Card className="group overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md">
                                <div className="relative h-[250px] overflow-hidden bg-muted">
                                    <img
                                        src={scan.image}
                                        alt={`${scan.level} 3D scan preview`}
                                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent" />
                                    <span className="absolute bottom-4 left-4 flex size-10 items-center justify-center rounded-xl bg-background/90 text-primary shadow-sm">
                                        <ScanLine className="size-5" />
                                    </span>
                                </div>
                                <CardContent className="p-4">
                                    <h2 className="text-xl font-semibold tracking-tight text-foreground">{scan.level}</h2>
                                    <p className="mt-1 text-sm text-muted-foreground">{scan.projectName}</p>
                                    <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-3">
                                        <time className="text-sm text-muted-foreground">{scan.date}</time>
                                        <Link
                                            to="/projects/$projectId/scans/$scanId"
                                            params={{ projectId, scanId: String(scan.id) }}
                                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
                                        >
                                            View scan
                                            <ArrowRight className="size-4" />
                                        </Link>
                                    </div>
                                </CardContent>
                            </Card>
                        </StaggerItem>
                    ))}
                </div>
            </Skeleton>
        </StaggerContainer>
    )
}
