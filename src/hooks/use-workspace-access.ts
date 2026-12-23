import { queryOptions } from '@tanstack/react-query'
import { workspaceAccessApi } from '@/api/workspace-access'

export const workspaceAccessKey = ['workspace-access'] as const
export const workspaceAccessOptions = queryOptions({ queryKey: workspaceAccessKey, queryFn: workspaceAccessApi.list, staleTime: 60_000 })
