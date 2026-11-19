import { useSearchParams } from '@/hooks/use-search-params'
import { createFileRoute } from '@tanstack/react-router'
import type { FilterState } from '@/components/shared/searching'
import { useMemo } from 'react'
import * as z from 'zod'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { userApi, userKeys } from '@/api/users'
import type { CreateUserInput } from '@/api/users'
import { UserManagementUI } from '@/components/features/user-management'
import type { User } from '@/types/user'
import { toast } from 'sonner'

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
    const statusFilter = filters.find((filter) => filter.fieldId === 'status')?.value
    const params = useMemo(
        () => ({
            page,
            limit,
            ...(searchQuery ? { search: searchQuery } : {}),
            ...(statusFilter === 'Active' || statusFilter === 'Suspended'
                ? { status: statusFilter === 'Active' ? ('ACTIVE' as const) : ('SUSPENDED' as const) }
                : {}),
        }),
        [limit, page, searchQuery, statusFilter],
    )
    const { data: response, isPending } = useQuery({ queryKey: userKeys.list(params), queryFn: () => userApi.list(params) })

    const setQuery = (q: string) => mergeSearch({ q, page: 1 })
    const setFilters = (newFilters: FilterState[]) => mergeSearch({ filters: JSON.stringify(newFilters), page: 1 })
    const resetSearch = () => mergeSearch({ q: '', filters: '[]', page: 1 })

    // ----------------------------------------------------------------------
    // 2. DATA MUTATIONS (The "Container" responsibilities)
    // ----------------------------------------------------------------------
    const toggleStatusMutation = useMutation({
        mutationFn: (user: User) => userApi.updateStatus(user.id, user.status === 'Active' ? 'Suspended' : 'Active'),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.all })
            toast.success('User status updated')
        },
        onError: (error) => toast.error(error.message),
    })

    const deleteMutation = useMutation({
        mutationFn: (id: string) => userApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.all })
            toast.success('User deleted')
        },
        onError: (error) => toast.error(error.message),
    })

    const addUserMutation = useMutation({
        mutationFn: (values: CreateUserInput) => userApi.create(values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.all })
            toast.success('User created')
        },
        onError: (error) => toast.error(error.message),
    })

    const updateMutation = useMutation({
        mutationFn: ({ id, values }: { id: string; values: { name: string; phone: string; role: 'Customer' | 'Admin'; image: string } }) =>
            userApi.update(id, values),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: userKeys.all })
            toast.success('User updated')
        },
        onError: (error) => toast.error(error.message),
    })

    // ----------------------------------------------------------------------
    // 4. PRESENTATION (Rendering the extracted UI Component)
    // ----------------------------------------------------------------------
    return (
        <UserManagementUI
            users={response?.data ?? []}
            totalUsers={response?.meta.total ?? 0}
            loading={isPending}
            page={page}
            limit={limit}
            searchQuery={searchQuery}
            onSearchChange={setQuery}
            filters={filters}
            onFiltersChange={setFilters}
            onResetSearch={resetSearch}
            onAddUser={(values) => addUserMutation.mutateAsync(values)}
            onUpdateUser={(id, values) => updateMutation.mutateAsync({ id, values })}
            onToggleStatus={(user) => toggleStatusMutation.mutateAsync(user)}
            onDeleteUser={(id) => deleteMutation.mutateAsync(id)}
            isCreating={addUserMutation.isPending}
            isUpdating={updateMutation.isPending}
        />
    )
}
