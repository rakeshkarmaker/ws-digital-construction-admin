import { createFileRoute } from '@tanstack/react-router'
import { notificationApi } from '@/api/notifications'
import { NotificationsUI } from '@/components/features/notifications'
import { useQuery } from '@tanstack/react-query'

export const Route = createFileRoute('/__main/notifications')({
    component: RouteComponent,
})

function RouteComponent() {
    const {
        data: response,
        isLoading,
        isFetching,
    } = useQuery({
        queryKey: ['notifications'],
        queryFn: () => notificationApi.list(),
    })
    const data = response?.data ?? []

    return <NotificationsUI notifications={data} isLoading={isLoading || isFetching} />
}
