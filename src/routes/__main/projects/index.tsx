import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { projectCompanyOptions, projectOptions, projectsApi, projectsKey, projectsOptions } from '@/api/projects'
import { ProjectCreateDialog } from '@/components/features/dashboard/project-create-dialog'
import { hasModulePermission } from '@/lib/permission'
import { toast } from 'sonner'
import { ProjectsUI } from '@/components/features/dashboard/projects-ui'
import type { FilterState } from '@/components/shared/searching'
import { applyFilters, applySearch, paginate } from '@/lib/apply-filters'
import type { ProjectStatusTab } from '@/types/dashboard'
import type { ProjectInput, ProjectSummary } from '@/types/project'

const PROJECTS_PER_PAGE = 4

export const Route = createFileRoute('/__main/projects/')({
    component: ProjectsIndexRoute,
})

function ProjectsIndexRoute() {
    const { user } = Route.useRouteContext()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const canCreate = hasModulePermission(user, 'projects', 'create')
    const [showCreate, setShowCreate] = useState(false)
    const companies = useQuery({ ...projectCompanyOptions, enabled: showCreate && canCreate })
    const create = useMutation({
        mutationFn: ({ input, cover }: { input: ProjectInput; cover?: File }) => projectsApi.create(input, cover),
        onSuccess: (project) => {
            queryClient.setQueryData(projectOptions(project.id).queryKey, project)
            void queryClient.invalidateQueries({ queryKey: projectsKey, exact: true })
            void queryClient.invalidateQueries({ queryKey: ['companies'], exact: true })
            setShowCreate(false)
            toast.success('Project added')
            void navigate({ to: '/projects/$projectId', params: { projectId: project.id } })
        },
    })
    const [filters, setFilters] = useState<FilterState[]>([])
    const [searchQuery, setSearchQuery] = useState('')
    const [statusTab, setStatusTab] = useState<ProjectStatusTab>('all')
    const [page, setPage] = useState(1)
    const query = useQuery(projectsOptions)
    const projects = query.data ?? []
    const filteredProjects = useMemo(() => {
        const byStatus = projects.filter((project) => {
            if (statusTab === 'active') return project.status !== 'Completed'
            if (statusTab === 'completed') return project.status === 'Completed'
            return true
        })
        const byFilter = applyFilters(byStatus, filters, (project, field) => project[field as keyof ProjectSummary])
        return applySearch(byFilter, searchQuery, ['name', 'location', 'category', 'companyName'])
    }, [projects, filters, searchQuery, statusTab])

    const visibleProjects = useMemo(() => paginate(filteredProjects, page, PROJECTS_PER_PAGE), [filteredProjects, page])

    const handleFiltersChange = (nextFilters: FilterState[]) => {
        setFilters(nextFilters)
        setPage(1)
    }

    const handleSearchChange = (query: string) => {
        setSearchQuery(query)
        setPage(1)
    }

    const handleStatusTabChange = (nextTab: ProjectStatusTab) => {
        setStatusTab(nextTab)
        setPage(1)
    }

    return (
        <>
            <ProjectsUI
                onAdd={
                    canCreate
                        ? () => {
                              create.reset()
                              setShowCreate(true)
                          }
                        : undefined
                }
                projects={projects}
                filteredProjects={filteredProjects}
                visibleProjects={visibleProjects}
                filters={filters}
                onFiltersChange={handleFiltersChange}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                statusTab={statusTab}
                onStatusTabChange={handleStatusTabChange}
                page={page}
                pageSize={PROJECTS_PER_PAGE}
                onPageChange={setPage}
                isLoading={query.isPending}
                isError={query.isError}
                onRetry={() => void query.refetch()}
            />
            {showCreate && canCreate && (
                <ProjectCreateDialog
                    companies={companies.data ?? []}
                    canOpenCompanies={hasModulePermission(user, 'companies', 'read')}
                    loading={companies.isPending}
                    loadError={companies.isError}
                    saving={create.isPending}
                    error={create.error?.message}
                    onRetry={() => void companies.refetch()}
                    onClose={() => setShowCreate(false)}
                    onCreate={(input, cover) => create.mutate({ input, cover })}
                />
            )}
        </>
    )
}
