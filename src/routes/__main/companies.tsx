import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { z } from 'zod'
import { companiesApi, companiesKey, companiesOptions } from '@/api/companies'
import { CompaniesUI } from '@/components/features/management/companies-ui'
import { useManagementRecords } from '@/hooks/use-management-records'
import { hasModulePermission } from '@/lib/permission'
import { applyFilters, applySearch } from '@/lib/apply-filters'
import type { FilterOption, FilterState } from '@/components/shared/searching'
import type { Company, CompanyInput } from '@/types/company'

const filterOptions = [
    { id: 'name', label: 'Company' },
    { id: 'contact', label: 'Contact' },
    { id: 'email', label: 'Email' },
    { id: 'location', label: 'Location' },
    { id: 'projects', label: 'Projects', type: 'number' },
    { id: 'status', label: 'Status', type: 'select', options: ['Active', 'Inactive'].map((value) => ({ label: value, value })) },
] satisfies FilterOption[]

export const Route = createFileRoute('/__main/companies')({
    validateSearch: z.object({ search: z.string().catch('').optional() }),
    component: CompaniesRoute,
})

function CompaniesRoute() {
    const { search = '' } = Route.useSearch()
    const { user } = Route.useRouteContext()
    const [filters, setFilters] = useState<FilterState[]>([])
    const query = useQuery(companiesOptions)
    const actions = useManagementRecords<Company, CompanyInput & { id: string }>(
        companiesKey,
        'Company',
        ({ id, ...input }) => {
            return id ? companiesApi.update(id, input) : companiesApi.create(input)
        },
        companiesApi.delete,
    )

    const filteredRows = applyFilters(query.data ?? [], filters, (company, field) => company[field as keyof Company])

    return (
        <CompaniesUI
            actions={actions}
            canCreate={hasModulePermission(user, 'companies', 'create')}
            canEdit={hasModulePermission(user, 'companies', 'update')}
            canDelete={hasModulePermission(user, 'companies', 'delete')}
            rows={applySearch(filteredRows, search.trim(), ['name', 'contact', 'email', 'location', 'status'])}
            filter={{ options: filterOptions, filters, onFiltersChange: setFilters }}
            search={search}
            loading={query.isPending}
            error={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
