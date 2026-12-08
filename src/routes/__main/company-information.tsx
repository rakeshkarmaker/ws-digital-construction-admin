import { companyInformationApi } from '@/api/company-information'
import { CompanyInformationUI } from '@/components/features/company-information'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/__main/company-information')({
    component: RouteComponent,
})

function RouteComponent() {
    const { data: profile, isLoading } = useQuery({
        queryKey: ['company-information', 'profile'],
        queryFn: () => companyInformationApi.profile(),
    })

    return <CompanyInformationUI profile={profile} isLoading={isLoading} />
}
