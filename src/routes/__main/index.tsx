import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { buildDashboardOverview } from '@/api/dashboard'
import { projectsOptions } from '@/api/projects'
import { DashboardUI } from '@/components/features/dashboard'
import { hasModulePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main/')({ component: RouteComponent })

function RouteComponent() {
    const { user } = Route.useRouteContext()
    const canReadProjects = hasModulePermission(user, 'projects', 'read')
    const query = useQuery({ ...projectsOptions, enabled: canReadProjects })
    if (!canReadProjects) return <p className="text-muted-foreground">Your workspace role does not grant access to project activity.</p>
    if (query.isError) throw query.error
    return <DashboardUI overview={buildDashboardOverview(query.data ?? [])} isLoading={query.isPending} />
}
