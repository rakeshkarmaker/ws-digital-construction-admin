import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import { ConsultationsUI } from '@/components/features/consultations/consultations-ui'
import { consultationsApi } from '@/api/consultations'

export const Route = createFileRoute('/__main/consultations')({
    component: ConsultationsRoute,
})

function ConsultationsRoute() {
    const query = useQuery({ queryKey: ['consultations'], queryFn: consultationsApi.list })

    return <ConsultationsUI rows={query.data ?? []} loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
}
