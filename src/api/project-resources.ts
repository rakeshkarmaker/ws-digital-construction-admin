import { queryOptions } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { authenticatedBlob, authenticatedRequest } from '@/api/auth'
import { projectsKey } from '@/api/projects'
import type { ProjectResource, ProjectResourceInput, ProjectResourceKind } from '@/types/project-resource'

const path = (projectId: string, kind: ProjectResourceKind) => '/admin/projects/' + encodeURIComponent(projectId) + '/resources/' + kind
const resourcePath = (record: Pick<ProjectResource, 'projectId' | 'kind' | 'id'>) =>
    path(record.projectId, record.kind) + '/' + encodeURIComponent(record.id)

export const resourceKey = (projectId: string, kind: ProjectResourceKind) => [...projectsKey, projectId, 'resources', kind] as const

export const projectResourceApi = {
    save(projectId: string, kind: ProjectResourceKind, id: string, input: ProjectResourceInput, file?: File) {
        const url = id ? resourcePath({ projectId, kind, id }) : path(projectId, kind)
        if (!file) return authenticatedRequest<ProjectResource>(url, id ? 'PATCH' : 'POST', input)
        const data = new FormData()
        for (const [key, value] of Object.entries(input)) {
            if (value !== undefined) data.set(key, value)
        }
        data.set('file', file)
        return authenticatedRequest<ProjectResource>(url, id ? 'PATCH' : 'POST', data)
    },
    delete: (projectId: string, kind: ProjectResourceKind, id: string) =>
        authenticatedRequest<void>(resourcePath({ projectId, kind, id }), 'DELETE'),
    file: (record: ProjectResource) => authenticatedBlob(resourcePath(record) + '/file'),
    async download(client: QueryClient, record: ProjectResource) {
        const blob = await client.fetchQuery(projectFileOptions(record))
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = record.fileName ?? record.title
        document.body.appendChild(link)
        link.click()
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    },
}

export const projectResourceOptions = (projectId: string, kind: ProjectResourceKind) =>
    queryOptions({
        queryKey: resourceKey(projectId, kind),
        queryFn: () => authenticatedRequest<ProjectResource[]>(path(projectId, kind), 'GET'),
        staleTime: 60_000,
    })

export const projectFileOptions = (item: ProjectResource) =>
    queryOptions({
        queryKey: ['project-resource-file', item.projectId, item.kind, item.id, item.updatedAt],
        queryFn: () => projectResourceApi.file(item),
        staleTime: 60_000,
        gcTime: 30_000,
        retry: false,
    })
