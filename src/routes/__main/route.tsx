import { AppSidebar } from '@/components/layout/app-sidebar'
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar'
import { TooltipProvider } from '@/components/ui/tooltip'
import { createFileRoute, Outlet, useRouterState, Link } from '@tanstack/react-router'
import { ModeToggle } from '@/components/layout/mode-toggle'
import { motion, AnimatePresence } from 'motion/react'
import { motionTokens } from '@/lib/motionTokens'
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb'
import { getModuleByPath, MODULES } from '@/lib/module'
import { MOCK_ADMIN } from '@/api/auth'

export const Route = createFileRoute('/__main')({
    beforeLoad: () => ({ user: MOCK_ADMIN }),
    component: RouteComponent,
})

function RouteComponent() {
    const { user } = Route.useRouteContext()
    const pathname = useRouterState({ select: (s) => s.location.pathname })

    // Attempt to match the exact pathname to a module in our registry.
    // Fallback to formatting the pathname if it's a sub-route or unmatched.
    const moduleKey = getModuleByPath(pathname)
    const formattedModule = moduleKey
        ? MODULES[moduleKey].title
        : pathname
              .split('/')
              .filter(Boolean)
              .pop()
              ?.split('-')
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(' ') || 'Dashboard'

    return (
        <SidebarProvider>
            <TooltipProvider>
                <AppSidebar user={user} />
                <SidebarInset>
                    <header className="sticky top-0 z-10 bg-sidebar flex h-16 items-center justify-between gap-4 px-4 sm:px-6 border-b border-border/40">
                        <div className="flex items-center gap-4">
                            <SidebarTrigger className="-ml-1 text-primary" />
                            <div className="flex flex-col gap-0.5">
                                <Breadcrumb>
                                    <BreadcrumbList className="items-baseline">
                                        <BreadcrumbItem>
                                            <BreadcrumbLink asChild>
                                                <Link to="/">Dashboard</Link>
                                            </BreadcrumbLink>
                                        </BreadcrumbItem>
                                        {moduleKey !== 'dashboard' && pathname !== '/' && (
                                            <>
                                                <BreadcrumbSeparator className="self-center" />
                                                <BreadcrumbItem>
                                                    <BreadcrumbPage className="text-xl font-bold text-foreground">
                                                        {formattedModule}
                                                    </BreadcrumbPage>
                                                </BreadcrumbItem>
                                            </>
                                        )}
                                    </BreadcrumbList>
                                </Breadcrumb>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="hidden sm:flex items-center gap-3">
                                <div className="flex flex-col items-end">
                                    <span className="text-sm font-medium">{user.name}</span>
                                    <span className="text-xs text-muted-foreground">{user.email}</span>
                                </div>
                                <div className="size-10 rounded-full overflow-hidden bg-muted">
                                    <img src={user.image || '/placeholder.jpg'} alt={user.name} className="size-full object-cover" />
                                </div>
                            </div>
                            <ModeToggle />
                        </div>
                    </header>
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={pathname}
                            className="flex flex-1 flex-col gap-4 p-4 sm:p-6 min-w-0 w-full"
                            initial={{ opacity: 0, scale: 0.99 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.99 }}
                            transition={{ duration: motionTokens.duration.normal, ease: motionTokens.easing.smooth }}
                        >
                            <Outlet />
                        </motion.div>
                    </AnimatePresence>
                </SidebarInset>
            </TooltipProvider>
        </SidebarProvider>
    )
}
