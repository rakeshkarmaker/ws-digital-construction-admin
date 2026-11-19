import { useSearchParams } from '@/hooks/use-search-params'
import { createFileRoute } from '@tanstack/react-router'
import type { FilterState } from '@/components/shared/searching'
import { useMemo } from 'react'
import * as z from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { providerApi } from '@/api/providers'
import { ProviderManagementUI } from '@/components/features/provider-management'
import { applyFilters, applySearch, paginate } from '@/lib/apply-filters'

const searchSchema = z.object({
    page: z.number().catch(1).optional(),
    limit: z.number().catch(10).optional(),
    q: z.string().catch('').optional(),
    filters: z.string().catch('[]').optional(),
})

export const Route = createFileRoute('/__main/provider-management')({
    validateSearch: searchSchema,
    component: RouteComponent,
})

function RouteComponent() {
    // ----------------------------------------------------------------------
    // 1. DATA FETCHING & STATE MANAGEMENT (The "Container" responsibilities)
    // ----------------------------------------------------------------------
    const queryClient = useQueryClient()

    const {
        data: response,
        isLoading,
        isFetching,
    } = useQuery({
        queryKey: ['providers'],
        queryFn: () => providerApi.list(),
    })
    const providers = response?.data ?? []
    const search = Route.useSearch()
    const mergeSearch = useSearchParams()

    const page = search.page ?? 1
    const limit = search.limit ?? 10
    const searchQuery = search.q ?? ''
    const filters: FilterState[] = useMemo(() => {
        try {
            return JSON.parse(search.filters ?? '[]')
        } catch {
            return []
        }
    }, [search.filters])

    const setQuery = (q: string) => mergeSearch({ q, page: 1 })
    const setFilters = (newFilters: FilterState[]) => mergeSearch({ filters: JSON.stringify(newFilters), page: 1 })
    const resetSearch = () => mergeSearch({ q: '', filters: '[]', page: 1 })

    // ----------------------------------------------------------------------
    // 2. DATA MUTATIONS (The "Container" responsibilities)
    // ----------------------------------------------------------------------
    const toggleStatusMutation = useMutation({
        mutationFn: (id: number) => providerApi.toggleStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['providers'] })
        },
    })

    const deleteMutation = useMutation({
        mutationFn: (id: number) => providerApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['providers'] })
        },
    })

    const bulkDeleteMutation = useMutation({
        mutationFn: (ids: number[]) => providerApi.bulkDelete(ids),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['providers'] })
        },
    })

    const bulkStatusMutation = useMutation({
        mutationFn: ({ ids, status }: { ids: number[]; status: 'Active' | 'Suspended' }) => providerApi.bulkUpdateStatus(ids, status),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['providers'] })
        },
    })

    const addProviderMutation = useMutation({
        mutationFn: (values: Parameters<typeof providerApi.create>[0]) => providerApi.create(values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['providers'] })
        },
    })

    const handleToggleStatus = (id: number) => {
        toggleStatusMutation.mutate(id)
    }

    const handleDeleteProvider = (id: number) => {
        deleteMutation.mutate(id)
    }

    const handleBulkDelete = (ids: string[]) => {
        bulkDeleteMutation.mutate(ids.map(Number))
    }

    const handleBulkStatusChange = (ids: string[], status: string) => {
        bulkStatusMutation.mutate({ ids: ids.map(Number), status: status as 'Active' | 'Suspended' })
    }

    // ----------------------------------------------------------------------
    // 3. DATA PROCESSING (Filtering & Pagination)
    // ----------------------------------------------------------------------
    const filteredProviders = useMemo(() => {
        let result = applySearch(providers, searchQuery, ['name', 'businessName', 'email'])
        result = applyFilters(result, filters, (provider, fieldId) => provider[fieldId as keyof typeof provider])
        return result
    }, [providers, searchQuery, filters])

    const paginatedProviders = useMemo(() => paginate(filteredProviders, page, limit), [filteredProviders, page, limit])

    // ----------------------------------------------------------------------
    // 4. PRESENTATION (Rendering the extracted UI Component)
    // ----------------------------------------------------------------------
    return (
        <ProviderManagementUI
            providers={paginatedProviders}
            totalProviders={filteredProviders.length}
            page={page}
            limit={limit}
            searchQuery={searchQuery}
            onSearchChange={setQuery}
            filters={filters}
            onFiltersChange={setFilters}
            onResetSearch={resetSearch}
            onToggleStatus={handleToggleStatus}
            onDeleteProvider={handleDeleteProvider}
            onAddProvider={(values) => addProviderMutation.mutate(values)}
            onBulkDelete={handleBulkDelete}
            onBulkStatusChange={handleBulkStatusChange}
            isLoading={isLoading || isFetching}
        />
    )
}
