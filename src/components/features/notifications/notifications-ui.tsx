import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { NotificationItem } from '@/types/notification'

export interface NotificationsUIProps {
    notifications: NotificationItem[]
    isLoading?: boolean
}

export function NotificationsUI({ notifications, isLoading = false }: NotificationsUIProps) {
    return (
        <div className="flex w-full max-w-full flex-col gap-6 overflow-hidden">


            <section aria-label="Recent notifications" role="list">
                <StaggerContainer className="flex flex-col gap-4">
                    {isLoading
                        ? Array.from({ length: 5 }, (_, index) => <Skeleton key={index} className="h-24 w-full rounded-xl" />)
                        : notifications.map((notification) => (
                              <StaggerItem key={notification.id}>
                                  <Card
                                      role="listitem"
                                      className="flex-row items-start justify-between gap-4 rounded-xl border border-border/80 bg-card px-4 py-4 shadow-none sm:px-5 sm:py-5"
                                  >
                                      <CardHeader className="min-w-0 flex-1 gap-1 px-0">
                                          <CardTitle className="text-base font-medium leading-7 sm:text-lg">{notification.title}</CardTitle>
                                          <CardDescription className="text-sm leading-relaxed">{notification.description}</CardDescription>
                                      </CardHeader>
                                      <CardAction className="shrink-0 text-xs text-muted-foreground sm:text-sm">
                                          <time>{notification.timeLabel}</time>
                                      </CardAction>
                                  </Card>
                              </StaggerItem>
                          ))}
                </StaggerContainer>
            </section>
        </div>
    )
}
