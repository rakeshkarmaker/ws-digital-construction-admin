import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { providerApi } from '@/api/providers'
import type { Provider } from '@/types/provider'

export const providerKeys = {
    all: ['providers'] as const,
    lists: () => [...providerKeys.all, 'list'] as const,
    list: (params?: Record<string, unknown>) => [...providerKeys.lists(), params] as const,
    details: () => [...providerKeys.all, 'detail'] as const,
    detail: (id: number) => [...providerKeys.details(), id] as const,
}

export function useProviders() {
    return useQuery({
        queryKey: providerKeys.all,
        queryFn: () => providerApi.list(),
    })
}

export function useCreateProvider() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (payload: Omit<Provider, 'id'>) => providerApi.create(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: providerKeys.all })
        },
    })
}

export function useUpdateProvider() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: ({ id, data }: { id: number; data: Partial<Omit<Provider, 'id'>> }) => providerApi.update(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: providerKeys.all })
        },
    })
}

export function useToggleProviderStatus() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => providerApi.toggleStatus(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: providerKeys.all })
        },
    })
}

export function useDeleteProvider() {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: (id: number) => providerApi.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: providerKeys.all })
        },
    })
}
