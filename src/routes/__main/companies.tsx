import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { companiesApi } from '@/api/companies'
import { CompaniesUI } from '@/components/features/management/companies-ui'
import { useManagementRecords } from '@/hooks/use-management-records'
import { applySearch } from '@/lib/apply-filters'
import type { Company } from '@/types/company'

const queryKey = ['companies'] as const

export const Route = createFileRoute('/__main/companies')({
    validateSearch: z.object({ search: z.string().catch('').optional() }),
    component: CompaniesRoute,
})

function CompaniesRoute() {
    const { search = '' } = Route.useSearch()
    const query = useQuery({ queryKey, queryFn: companiesApi.list })
    const actions = useManagementRecords<Company>(
        queryKey,
        'Company',
        ({ id, ...input }) => {
            return id ? companiesApi.update(id, input) : companiesApi.create(input)
        },
        companiesApi.delete,
    )

    return (
        <CompaniesUI
            actions={actions}
            rows={applySearch(query.data ?? [], search.trim(), ['name', 'contact', 'email', 'location', 'status'])}
            search={search}
            loading={query.isPending}
            error={query.isError}
            onRetry={() => void query.refetch()}
        />
    )
}
