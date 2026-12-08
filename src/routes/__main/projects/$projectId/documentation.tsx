import { useEffect, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { dashboardApi } from '@/api/dashboard'
import { ProjectDocumentationUI } from '@/components/features/dashboard/project-documentation-ui'

export const Route = createFileRoute('/__main/projects/$projectId/documentation')({
    component: ProjectDocumentationRoute,
})

function ProjectDocumentationRoute() {
    const { projectId } = Route.useParams()
    const id = Number(projectId)
    const queryClient = useQueryClient()
    const [content, setContent] = useState('')
    const { data: project, isLoading } = useQuery({ queryKey: ['dashboard', 'project', id], queryFn: () => dashboardApi.project(id) })
    const updateDocumentation = useMutation({
        mutationFn: ({ projectId: targetId, documentation }: { projectId: number; documentation: string }) => dashboardApi.updateDocumentation(targetId, documentation),
        onSuccess: (savedProject) => queryClient.setQueryData(['dashboard', 'project', id], savedProject),
    })

    useEffect(() => {
        if (project) setContent(project.documentation ?? `<p>${project.description}</p>`)
    }, [project])

    const handleSave = async () => {
        try {
            await updateDocumentation.mutateAsync({ projectId: id, documentation: content })
            toast.success('Project documentation saved.')
        } catch {
            toast.error('Unable to save project documentation.')
        }
    }

    return <ProjectDocumentationUI projectId={projectId} projectName={project?.name} category={project?.category} content={content} isLoading={isLoading} isSaving={updateDocumentation.isPending} onContentChange={setContent} onSave={handleSave} />
}
