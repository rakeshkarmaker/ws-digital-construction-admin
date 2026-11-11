import { createFileRoute } from '@tanstack/react-router'
import { reportApi } from '@/api/report'
import { ReportsUI } from '@/components/features/reports'

export const Route = createFileRoute('/__main/reports')({
    loader: () => reportApi.overview(),
    component: RouteComponent,
})

function RouteComponent() {
    const overview = Route.useLoaderData()

    return <ReportsUI overview={overview} />
}
