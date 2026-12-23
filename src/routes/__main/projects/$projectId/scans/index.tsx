import { createFileRoute } from '@tanstack/react-router'
import { ProjectResourcesPage } from '@/components/features/dashboard/project-resources-page'

export const Route = createFileRoute('/__main/projects/$projectId/scans/')({ component: ProjectResourcesRoute })

function ProjectResourcesRoute() {
    const { projectId } = Route.useParams()
    const { user } = Route.useRouteContext()
    return <ProjectResourcesPage projectId={projectId} kind="scans" user={user} />
}
