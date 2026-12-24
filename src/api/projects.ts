import { useRouteContext } from '@tanstack/react-router'
import { queryOptions } from '@tanstack/react-query'
import { authenticatedRequest, authenticatedBlob } from '@/api/auth'
import type { EntryDraft, ProjectEntry, ProjectInput, ProjectSummary } from '@/types/project'

const path = '/admin/projects'
export const projectsKey = ['projects'] as const

function projectBody(input: ProjectInput, cover?: File) {
    if (!cover) return input
    const form = new FormData()
    for (const [key, value] of Object.entries(input)) {
        if (value !== undefined) form.set(key, value ?? '')
    }
    form.set('cover', cover)
    return form
}

export const projectsApi = {
    list: () => authenticatedRequest<ProjectSummary[]>(path, 'GET'),
    create: (input: ProjectInput, cover?: File) => authenticatedRequest<ProjectSummary>(path, 'POST', projectBody(input, cover)),
    update: (id: string, input: ProjectInput, cover?: File) =>
        authenticatedRequest<ProjectSummary>(path + '/' + encodeURIComponent(id), 'PATCH', projectBody(input, cover)),
    delete: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id), 'DELETE'),
    companyOptions: () => authenticatedRequest<{ id: string; name: string }[]>(path + '/company-options', 'GET'),
    get: (id: string) => authenticatedRequest<ProjectSummary>(path + '/' + encodeURIComponent(id), 'GET'),
}

export const projectsOptions = queryOptions({ queryKey: projectsKey, queryFn: projectsApi.list, staleTime: 60_000 })

export const projectCompanyOptions = queryOptions({
    queryKey: ['companies', 'project-options'],
    queryFn: projectsApi.companyOptions,
    staleTime: 60_000,
})

export const projectOptions = (id: string) =>
    queryOptions({ queryKey: [...projectsKey, id], queryFn: () => projectsApi.get(id), staleTime: 60_000, retry: false })

const entriesPath = (projectId: string) => path + '/' + encodeURIComponent(projectId) + '/documentation'

export const documentationOptions = (projectId: string) =>
    queryOptions({
        queryKey: [...projectsKey, projectId, 'documentation'],
        queryFn: () => authenticatedRequest<ProjectEntry[]>(entriesPath(projectId), 'GET'),
        retry: false,
    })

function entryBody(draft: EntryDraft) {
    if (!draft.images.length && !draft.removeImages.length) return { body: draft.body }
    const data = new FormData()
    data.set('body', draft.body)
    draft.images.forEach((file) => data.append('images', file))
    draft.removeImages.forEach((id) => data.append('removeImages', id))
    return data
}

export const documentationApi = {
    create: (projectId: string, draft: EntryDraft) => authenticatedRequest<ProjectEntry>(entriesPath(projectId), 'POST', entryBody(draft)),
    edit: (projectId: string, id: string, draft: EntryDraft) =>
        authenticatedRequest<ProjectEntry>(entriesPath(projectId) + '/' + encodeURIComponent(id), 'PATCH', entryBody(draft)),
    delete: (projectId: string, id: string) => authenticatedRequest<void>(entriesPath(projectId) + '/' + encodeURIComponent(id), 'DELETE'),
}

export function useEntryImageOptions(entry: ProjectEntry, id: string) {
    const { user } = useRouteContext({ from: '/__main' })
    const url = entriesPath(entry.projectId) + '/' + encodeURIComponent(entry.id) + '/images/' + encodeURIComponent(id)
    return queryOptions({
        queryKey: ['projects', user.id, entry.projectId, 'entry-images', entry.id, id],
        queryFn: () => authenticatedBlob(url),
        staleTime: 60000,
        gcTime: 30000,
        retry: false,
    })
}
