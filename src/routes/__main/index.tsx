import { createFileRoute } from '@tanstack/react-router'
import { dashboardApi } from '@/api/dashboard'
import { DashboardUI } from '@/components/features/dashboard'

export const Route = createFileRoute('/__main/')({
    loader: () => dashboardApi.overview(),
    component: RouteComponent,
})

function RouteComponent() {
    const overview = Route.useLoaderData()

    return <DashboardUI overview={overview} />
}
