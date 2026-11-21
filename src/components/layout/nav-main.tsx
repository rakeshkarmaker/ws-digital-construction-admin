import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    useSidebar,
} from '@/components/ui/sidebar'
import { hasRoutePermission } from '@/lib/permission'
import { MOCK_ADMIN } from '@/api/auth'
import type { AdminUser } from '@/types/user'
import { Link, useRouterState } from '@tanstack/react-router'
import {
    BadgePercent,
    BarChart3,
    Bell,
    Boxes,
    Briefcase,
    ChevronRight,
    ClipboardList,
    CreditCard,
    LayoutDashboard,
    LineChart,
    Package,
    Repeat,
    Settings,
    ShoppingBag,
    SlidersHorizontal,
    Tags,
    UsersRound,
    Warehouse,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SubNavItem {
    title: string
    url: string
    icon?: LucideIcon
}

interface NavItem {
    title: string
    url: string
    icon: LucideIcon
    items?: SubNavItem[]
}

const NAV_ITEMS: NavItem[] = [
    {
        title: 'Dashboard',
        url: '/',
        icon: LayoutDashboard,
    },
    {
        title: 'Catalog',
        url: '/products',
        icon: Boxes,
        items: [
            {
                title: 'All Products',
                url: '/products',
                icon: Package,
            },
            {
                title: 'Inventory',
                url: '/inventory',
                icon: Warehouse,
            },
            {
                title: 'Categories',
                url: '/categories',
                icon: Tags,
            },
            {
                title: 'Dynamic Pricing',
                url: '/dynamic-pricing',
                icon: BadgePercent,
            },
        ],
    },
    {
        title: 'Orders & Sales',
        url: '/orders',
        icon: ShoppingBag,
        items: [
            {
                title: 'Orders List',
                url: '/orders',
                icon: ClipboardList,
            },
            {
                title: 'Payments',
                url: '/payments',
                icon: CreditCard,
            },
        ],
    },
    {
        title: 'Performance',
        url: '/reports',
        icon: BarChart3,
        items: [
            {
                title: 'Business Reports',
                url: '/reports',
                icon: LineChart,
            },
        ],
    },
    {
        title: 'Administration',
        url: '/settings',
        icon: Settings,
        items: [
            {
                title: 'User Accounts',
                url: '/user-management',
                icon: UsersRound,
            },
            {
                title: 'Providers',
                url: '/provider-management',
                icon: Briefcase,
            },
            {
                title: 'Subscriptions',
                url: '/subscriptions',
                icon: Repeat,
            },
            {
                title: 'Notifications',
                url: '/notifications',
                icon: Bell,
            },
            {
                title: 'Store Settings',
                url: '/settings',
                icon: SlidersHorizontal,
            },
        ],
    },
]

export function NavMain({ user = MOCK_ADMIN }: { user?: AdminUser }) {
    const pathname = useRouterState({ select: (s) => s.location.pathname })
    const { setOpenMobile } = useSidebar()

    const visibleItems = NAV_ITEMS
        .map((item) => {
            if (!item.items) {
                return hasRoutePermission(user, item.url) ? item : null
            }

            const visibleSubItems = item.items.filter((sub) => hasRoutePermission(user, sub.url))
            if (visibleSubItems.length === 0) return null

            return {
                ...item,
                items: visibleSubItems,
            }
        })
        .filter((item): item is NavItem => item !== null)

    return (
        <SidebarGroup className="p-2">
            <SidebarMenu className="gap-1">
                {visibleItems.map((item) => {
                    const Icon = item.icon
                    const hasSubItems = Boolean(item.items?.length)
                    const isItemActive = item.url === '/' ? pathname === '/' : pathname === item.url
                    const hasActiveSub =
                        hasSubItems &&
                        item.items?.some((sub) =>
                            sub.url === '/' ? pathname === '/' : pathname === sub.url || pathname.startsWith(`${sub.url}/`),
                        )

                    if (!hasSubItems) {
                        return (
                            <SidebarMenuItem key={item.title}>
                                <SidebarMenuButton
                                    asChild
                                    isActive={isItemActive}
                                    tooltip={item.title}
                                    onClick={() => setOpenMobile(false)}
                                    className={cn(
                                        'group/item relative flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all select-none',
                                        isItemActive
                                            ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/15'
                                            : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                    )}
                                >
                                    <Link to={item.url} preload="intent">
                                        <Icon
                                            className={cn(
                                                'size-4 shrink-0 transition-colors',
                                                isItemActive
                                                    ? 'text-primary'
                                                    : 'text-muted-foreground group-hover/item:text-foreground',
                                            )}
                                        />
                                        <span>{item.title}</span>
                                        {isItemActive && (
                                            <span
                                                className="ml-auto size-1.5 rounded-full bg-primary shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )
                    }

                    return (
                        <Collapsible
                            key={item.title}
                            asChild
                            defaultOpen={true}
                            className="group/collapsible"
                        >
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip={item.title}
                                        className={cn(
                                            'group/parent flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all cursor-pointer select-none',
                                            hasActiveSub
                                                ? 'text-foreground font-semibold bg-sidebar-accent/50'
                                                : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-4 shrink-0 transition-colors',
                                                hasActiveSub
                                                    ? 'text-primary'
                                                    : 'text-muted-foreground group-hover/parent:text-foreground',
                                            )}
                                        />
                                        <span className="flex-1 text-left">{item.title}</span>
                                        <ChevronRight className="ml-auto size-4 shrink-0 text-muted-foreground/60 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub className="ml-3.5 pl-3 border-l border-sidebar-border/80 my-1 space-y-0.5">
                                        {item.items?.map((subItem) => {
                                            const isSubActive =
                                                subItem.url === '/'
                                                    ? pathname === '/'
                                                    : pathname === subItem.url || pathname.startsWith(`${subItem.url}/`)
                                            const SubIcon = subItem.icon

                                            return (
                                                <SidebarMenuSubItem key={subItem.title}>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isSubActive}
                                                        className={cn(
                                                            'group/sub flex items-center gap-2 rounded-md px-2 py-1.5 text-xs font-medium transition-all select-none',
                                                            isSubActive
                                                                ? 'bg-primary/10 text-primary font-semibold hover:bg-primary/15'
                                                                : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50',
                                                        )}
                                                    >
                                                        <Link
                                                            to={subItem.url}
                                                            preload="intent"
                                                            onClick={() => setOpenMobile(false)}
                                                        >
                                                            {SubIcon && (
                                                                <SubIcon
                                                                    className={cn(
                                                                        'size-3.5 shrink-0 transition-colors',
                                                                        isSubActive
                                                                            ? 'text-primary'
                                                                            : 'text-muted-foreground/70 group-hover/sub:text-foreground',
                                                                    )}
                                                                />
                                                            )}
                                                            <span className="truncate">{subItem.title}</span>
                                                            {isSubActive && (
                                                                <span
                                                                    className="ml-auto size-1.5 rounded-full bg-primary shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                            )}
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            )
                                        })}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </Collapsible>
                    )
                })}
            </SidebarMenu>
        </SidebarGroup>
    )
}
