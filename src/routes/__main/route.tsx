import { AppSidebar, SiteHeader } from '@/components/layout'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { createFileRoute, Outlet, redirect, useRouterState } from '@tanstack/react-router'
import { motion, AnimatePresence } from 'motion/react'
import { motionTokens } from '@/lib/motionTokens'
import { authApi } from '@/api/auth'
import { getWorkspaceHome, hasRoutePermission } from '@/lib/permission'

export const Route = createFileRoute('/__main')({
    beforeLoad: async ({ location }) => {
        const session = await authApi.getSession(true)
        if (!session) throw redirect({ to: '/signin', replace: true })
        const home = getWorkspaceHome(session.user)
        if (!hasRoutePermission(session.user, location.pathname) && home !== location.pathname) {
            throw redirect({ to: home, replace: true })
        }
        return { user: session.user }
    },
    component: RouteComponent,
})

function RouteComponent() {
    const { user } = Route.useRouteContext()
    const pathname = useRouterState({ select: (s) => s.location.pathname })

    return (
        <div className="[--header-height:calc(--spacing(14))] flex min-h-screen flex-col bg-background">
            <SidebarProvider className="flex flex-col min-h-screen">
                <TooltipProvider>
                    <SiteHeader user={user} />
                    <div className="flex flex-1 min-h-0">
                        <AppSidebar user={user} />
                        <SidebarInset className="min-w-0 flex-1 overflow-x-hidden">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={pathname}
                                    className="flex flex-1 flex-col gap-4 p-4 sm:p-6 min-w-0 w-full"
                                    initial={{ opacity: 0, scale: 0.99 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.99 }}
                                    transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
                                >
                                    {hasRoutePermission(user, pathname) ? (
                                        <Outlet />
                                    ) : (
                                        <p role="status">Your workspace role has no accessible modules.</p>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </SidebarInset>
                    </div>
                </TooltipProvider>
            </SidebarProvider>
        </div>
    )
}
