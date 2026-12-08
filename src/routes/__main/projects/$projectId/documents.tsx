import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { dashboardApi } from '@/api/dashboard'
import { ProjectDocumentsUI } from '@/components/features/dashboard/project-documents-ui'

export const Route = createFileRoute('/__main/projects/$projectId/documents')({
    component: ProjectDocumentsRoute,
})

function ProjectDocumentsRoute() {
    const { projectId } = Route.useParams()
    const id = Number(projectId)
    const { data: project, isLoading: projectLoading } = useQuery({ queryKey: ['dashboard', 'project', id], queryFn: () => dashboardApi.project(id) })
    const { data: documents, isLoading: documentsLoading } = useQuery({ queryKey: ['dashboard', 'project', id, 'documents'], queryFn: () => dashboardApi.documents(id) })

    return <ProjectDocumentsUI projectId={projectId} projectName={project?.name} category={project?.category} documents={documents} isLoading={projectLoading || documentsLoading} onDownload={(document) => toast.info(`Download is not configured for ${document.name}.`)} />
}
