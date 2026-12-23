import { queryOptions } from '@tanstack/react-query'
import { authenticatedRequest } from '@/api/auth'
import type { ProjectDetails, ProjectInput, ProjectSummary } from '@/types/project'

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
    create: (input: ProjectInput, cover?: File) => authenticatedRequest<ProjectDetails>(path, 'POST', projectBody(input, cover)),
    update: (id: string, input: ProjectInput, cover?: File) =>
        authenticatedRequest<ProjectDetails>(path + '/' + encodeURIComponent(id), 'PATCH', projectBody(input, cover)),
    delete: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id), 'DELETE'),
    deleteDocumentation: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id) + '/documentation', 'DELETE'),
    companyOptions: () => authenticatedRequest<{ id: string; name: string }[]>(path + '/company-options', 'GET'),
    get: (id: string) => authenticatedRequest<ProjectDetails>(path + '/' + encodeURIComponent(id), 'GET'),
    updateDocumentation: (id: string, documentation: string) =>
        authenticatedRequest<ProjectDetails>(path + '/' + encodeURIComponent(id) + '/documentation', 'PATCH', { documentation }),
}

export const projectsOptions = queryOptions({ queryKey: projectsKey, queryFn: projectsApi.list, staleTime: 60_000 })

export const projectCompanyOptions = queryOptions({
    queryKey: ['companies', 'project-options'],
    queryFn: projectsApi.companyOptions,
    staleTime: 60_000,
})

export const projectOptions = (id: string) =>
    queryOptions({ queryKey: [...projectsKey, id], queryFn: () => projectsApi.get(id), staleTime: 60_000, retry: false })
