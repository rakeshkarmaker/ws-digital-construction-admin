import type { EntryDraft } from '@/types/project'
import { createFileRoute } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { documentationApi, documentationOptions, projectsKey } from '@/api/projects'
import { ProjectDocumentationUI } from '@/components/features/dashboard/project-documentation-ui'
import { hasModulePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main/projects/$projectId/documentation')({ component: ProjectDocumentationRoute })

type Change = { action: 'create'; draft: EntryDraft } | { action: 'edit'; id: string; draft: EntryDraft } | { action: 'delete'; id: string }

function ProjectDocumentationRoute() {
    const { projectId } = Route.useParams()
    const { user } = Route.useRouteContext()
    const client = useQueryClient()
    const options = documentationOptions(projectId)
    const query = useQuery(options)
    const mutation = useMutation({
        mutationFn: async (change: Change) => {
            if (change.action === 'delete') return documentationApi.delete(projectId, change.id)
            if (change.action === 'edit') return documentationApi.edit(projectId, change.id, change.draft)
            return documentationApi.create(projectId, change.draft)
        },
        onSuccess: async (entry, change) => {
            await client.cancelQueries({ queryKey: options.queryKey })
            client.setQueryData(options.queryKey, (rows = []) => {
                if (change.action === 'delete') return rows.filter((row) => row.id !== change.id)
                if (!entry) return rows
                if (rows.some((row) => row.id === entry.id)) return rows.map((row) => (row.id === entry.id ? entry : row))
                return [entry, ...rows]
            })
            void client.invalidateQueries({ queryKey: projectsKey, exact: true })
            void client.invalidateQueries({ queryKey: options.queryKey })
            toast.success(change.action === 'delete' ? 'Entry deleted' : change.action === 'edit' ? 'Changes saved' : 'Update posted')
        },
        onError: (error, change) => {
            if (change.action === 'delete') toast.error(error.message)
        },
    })
    return (
        <ProjectDocumentationUI
            key={projectId}
            author={user.name}
            entries={query.data ?? []}
            loading={query.isPending}
            error={query.error?.message}
            retry={() => void query.refetch()}
            busy={mutation.isPending}
            post={
                hasModulePermission(user, 'projects', 'create')
                    ? async (draft) => {
                          await mutation.mutateAsync({ action: 'create', draft })
                      }
                    : undefined
            }
            update={
                hasModulePermission(user, 'projects', 'update')
                    ? async (id, draft) => {
                          await mutation.mutateAsync({ action: 'edit', id, draft })
                      }
                    : undefined
            }
            remove={hasModulePermission(user, 'projects', 'delete') ? (id) => mutation.mutate({ action: 'delete', id }) : undefined}
        />
    )
}
