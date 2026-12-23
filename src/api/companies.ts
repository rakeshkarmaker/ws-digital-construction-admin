import { queryOptions } from '@tanstack/react-query'
import { authenticatedRequest } from '@/api/auth'
import type { Company, CompanyInput } from '@/types/company'

const path = '/admin/companies'
export const companiesKey = ['companies'] as const

export const companiesApi = {
    list: () => authenticatedRequest<Company[]>(path, 'GET'),
    create: (input: CompanyInput) => authenticatedRequest<Company>(path, 'POST', input),
    update: (id: string, input: CompanyInput) => authenticatedRequest<Company>(path + '/' + encodeURIComponent(id), 'PATCH', input),
    delete: (id: string) => authenticatedRequest<void>(path + '/' + encodeURIComponent(id), 'DELETE'),
}

export const companiesOptions = queryOptions({ queryKey: companiesKey, queryFn: companiesApi.list, staleTime: 60_000 })
