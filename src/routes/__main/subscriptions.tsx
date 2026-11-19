import { createFileRoute } from '@tanstack/react-router'
import { SubscriptionsUI } from '@/components/features/subscriptions'
import { getSubscriptionPlans } from '#/api'

export const Route = createFileRoute('/__main/subscriptions')({
    component: SubscriptionsPage,
})

function SubscriptionsPage() {
    return <SubscriptionsUI plans={getSubscriptionPlans()} />
}
