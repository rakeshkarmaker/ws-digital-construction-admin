import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { projectOptions, projectsApi, projectsKey } from '@/api/projects'
import { ProjectDocumentationUI } from '@/components/features/dashboard/project-documentation-ui'
import { hasModulePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main/projects/$projectId/documentation')({ component: ProjectDocumentationRoute })

function ProjectDocumentationRoute() {
    const { projectId } = Route.useParams()
    const { user } = Route.useRouteContext()
    const queryClient = useQueryClient()
    const options = projectOptions(projectId)
    const query = useQuery(options)
    const save = useMutation({
        mutationFn: (documentation: string) => projectsApi.updateDocumentation(projectId, documentation),
        onSuccess: (project) => {
            queryClient.setQueryData(options.queryKey, project)
            void queryClient.invalidateQueries({ queryKey: projectsKey, exact: true })
            toast.success('Project documentation saved')
        },
        onError: (error) => toast.error(error.message),
    })

    const remove = useMutation({
        mutationFn: () => projectsApi.deleteDocumentation(projectId),
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: options.queryKey, exact: true })
            void queryClient.invalidateQueries({ queryKey: projectsKey, exact: true })
            toast.success('Documentation deleted')
        },
        onError: (error) => toast.error(error.message),
    })

    if (query.isError) throw query.error

    return (
        <ProjectDocumentationUI
            key={projectId + ':' + (query.data?.updatedAt ?? '')}
            projectName={query.data?.name}
            content={query.data?.documentation ?? ''}
            isLoading={query.isPending}
            isSaving={save.isPending || remove.isPending}
            onDelete={query.data?.documentation && hasModulePermission(user, 'projects', 'delete') ? () => remove.mutate() : undefined}
            onSave={hasModulePermission(user, 'projects', 'update') ? (value) => save.mutate(value) : undefined}
        />
    )
}
