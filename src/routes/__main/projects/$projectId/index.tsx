import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { ArrowRight, CalendarDays, Clock3, FileText, MapPin, ScanLine, Images } from 'lucide-react'
import { dashboardApi } from '@/api/dashboard'
import { ProjectJourneyTimeline } from '@/components/features/dashboard/project-journey-timeline'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

export const Route = createFileRoute('/__main/projects/$projectId/')({
    component: ProjectDetailsRoute,
})

function ProjectDetailsRoute() {
    const { projectId } = Route.useParams()
    const projectKey = Number(projectId)
    const { data: project, isLoading } = useQuery({
        queryKey: ['dashboard', 'project', projectKey],
        queryFn: () => dashboardApi.project(projectKey),
    })

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6 overflow-hidden pb-10">
            <div>
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-foreground">Project Details</h1>
                        <p className="mt-2 text-muted-foreground">{project?.category ?? 'Project overview'}</p>
                    </div>
                    {project && (
                        <Badge
                            variant="outline"
                            className={
                                project.status === 'Completed'
                                    ? 'border-success/20 bg-success/10 text-success'
                                    : 'border-info/20 bg-info/10 text-info'
                            }
                        >
                            {project.status === 'Completed' ? 'Completed' : 'Active'}
                        </Badge>
                    )}
                </div>
            </div>

            <Skeleton loading={isLoading}>
                {project ? (
                    <>
                        <StaggerItem>
                            <Card className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                                <CardContent className="grid gap-6 p-4 md:grid-cols-[minmax(280px,0.75fr)_minmax(0,1.25fr)] md:p-6">
                                    <img
                                        src={project.image}
                                        alt={`${project.name} exterior`}
                                        className="h-64 w-full rounded-xl object-cover md:h-full md:min-h-[300px]"
                                    />
                                    <div className="flex flex-col justify-center">
                                        <div>
                                            <p className="text-sm font-semibold text-primary">PRJ-{String(project.id).padStart(3, '0')}</p>
                                            <h2 className="mt-2 text-2xl font-bold tracking-tight text-foreground">{project.name}</h2>
                                            <p className="mt-3 max-w-3xl leading-7 text-muted-foreground">{project.description}</p>
                                        </div>
                                        <div className="mt-6 grid gap-5 border-t border-border/60 pt-5 sm:grid-cols-2">
                                            <DetailFact icon={MapPin} label="Location" value={project.location} />
                                            <DetailFact icon={ScanLine} label="Project Type" value={project.category} />
                                            <DetailFact icon={CalendarDays} label="Start Date" value={project.startDate} />
                                            <DetailFact icon={Clock3} label="End Date" value={project.endDate} />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </StaggerItem>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <ResourceCard
                                to="/projects/$projectId/scans"
                                params={{ projectId }}
                                icon={ScanLine}
                                title="3D Scans"
                                count="12 files"
                            />
                            <ResourceCard
                                to="/projects/$projectId/photos"
                                params={{ projectId }}
                                icon={Images}
                                title="Progress Photos"
                                count="48 photos"
                            />
                            <ResourceCard
                                to="/projects/$projectId/documentation"
                                params={{ projectId }}
                                icon={FileText}
                                title="Documentation"
                                count="Project description"
                            />
                            <ResourceCard
                                to="/projects/$projectId/documents"
                                params={{ projectId }}
                                icon={FileText}
                                title="Documents & Files"
                                count="24 files"
                            />
                        </div>

                        <ProjectJourneyTimeline updates={project.updates} />
                    </>
                ) : !isLoading ? (
                    <Card className="rounded-2xl border-border/60 bg-card shadow-sm">
                        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
                            <h2 className="text-lg font-semibold text-foreground">Project not found</h2>
                            <p className="max-w-md text-sm text-muted-foreground">
                                This project is unavailable. Return to All Projects and choose a project from the list.
                            </p>
                            <Link to="/projects" className="mt-2 text-sm font-semibold text-primary hover:underline">
                                Back to All Projects
                            </Link>
                        </CardContent>
                    </Card>
                ) : null}
            </Skeleton>
        </StaggerContainer>
    )
}

function DetailFact({ icon: Icon, label, value }: { icon: typeof MapPin; label: string; value: string }) {
    return (
        <div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Icon className="size-4 text-primary" />
                {label}
            </p>
            <p className="mt-2 font-semibold text-foreground">{value}</p>
        </div>
    )
}

function ResourceCard({
    icon: Icon,
    title,
    count,
    to,
    params,
}: {
    icon: typeof ScanLine
    title: string
    count: string
    to?:
        | '/projects/$projectId/scans'
        | '/projects/$projectId/photos'
        | '/projects/$projectId/documents'
        | '/projects/$projectId/documentation'
    params?: { projectId: string }
}) {
    const content = (
        <>
            <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="size-5" />
                </span>
                <div>
                    <h3 className="font-semibold text-foreground">{title}</h3>
                    <p className="text-sm text-muted-foreground">{count}</p>
                </div>
            </div>
            <ArrowRight className="size-4 text-muted-foreground" />
        </>
    )
    return to && params ? (
        <Link
            to={to}
            params={params}
            className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-4 py-5 shadow-sm transition-colors hover:border-primary/30 hover:bg-muted/40"
        >
            {content}
        </Link>
    ) : (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border/60 bg-card px-4 py-5 shadow-sm">
            {content}
        </div>
    )
}
