import { supportApi } from '@/api/support'
import { HelpSupportUI } from '@/components/features/support'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/__main/support')({
    component: RouteComponent,
})

function RouteComponent() {
    const { data: information } = useQuery({
        queryKey: ['support', 'information'],
        queryFn: () => supportApi.information(),
    })

    if (!information) return null

    return <HelpSupportUI information={information} />
}
