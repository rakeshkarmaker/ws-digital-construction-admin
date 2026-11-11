import { SearchForm } from '@/components/layout/search-form'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useSidebar } from '@/components/ui/sidebar'
import { ModeToggle } from '@/components/layout/mode-toggle'
import { getModuleByPath, MODULES } from '@/lib/module'
import { Link, useRouterState } from '@tanstack/react-router'
import { PanelLeftIcon } from 'lucide-react'

export function SiteHeader() {
    const { toggleSidebar } = useSidebar()
    const pathname = useRouterState({ select: (s) => s.location.pathname })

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
        <header className="sticky top-0 z-50 flex w-full items-center border-b border-border/60 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-(--header-height) w-full items-center justify-between gap-3 px-4 sm:px-6">
                <div className="flex items-center gap-2 sm:gap-3">
                    <Button
                        className="h-8 w-8 text-foreground hover:bg-accent"
                        variant="ghost"
                        size="icon"
                        onClick={toggleSidebar}
                        aria-label="Toggle sidebar"
                    >
                        <PanelLeftIcon className="size-4" />
                    </Button>
                    <Separator
                        orientation="vertical"
                        className="mr-1 data-vertical:h-4 data-vertical:self-auto hidden sm:block"
                    />
                    <div className="flex items-center gap-3">
                        <Link to="/" className="flex items-center gap-2 group">
                            <div className="flex items-center justify-center size-8 rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                                <img src="/logo.avif" alt="AZ Sports" className="size-5 object-contain" />
                            </div>
                            <span className="font-bold text-sm tracking-tight text-foreground hidden md:inline-block">
                                AZ Sports
                            </span>
                        </Link>
                        <Separator
                            orientation="vertical"
                            className="mr-1 data-vertical:h-4 data-vertical:self-auto hidden md:block"
                        />
                        <Breadcrumb className="hidden sm:block">
                            <BreadcrumbList className="text-xs">
                                <BreadcrumbItem>
                                    <BreadcrumbLink asChild>
                                        <Link to="/">Dashboard</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                {moduleKey !== 'dashboard' && pathname !== '/' && (
                                    <>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            <BreadcrumbPage className="font-semibold text-foreground">
                                                {formattedModule}
                                            </BreadcrumbPage>
                                        </BreadcrumbItem>
                                    </>
                                )}
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3">
                    <SearchForm className="w-36 sm:w-56 md:w-64" />
                    <ModeToggle />
                </div>
            </div>
        </header>
    )
}
