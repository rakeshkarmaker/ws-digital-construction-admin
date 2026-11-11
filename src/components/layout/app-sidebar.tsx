import { NavMain } from './nav-main'
import { NavUser } from './nav-user'
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail } from '@/components/ui/sidebar'
import { MODULES, MODULE_KEYS } from '@/lib/module'
import { MODULE_ICONS } from '@/lib/module-icons'
import type { AdminUser } from '@/types/user'

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: AdminUser }) {
    // Derived from module keys
    const navMain = MODULE_KEYS.map((key) => {
        const Icon = MODULE_ICONS[key]
        return {
            key,
            title: MODULES[key].title,
            url: MODULES[key].path,
            icon: <Icon className="size-4" />,
        }
    })

    return (
        <Sidebar collapsible="icon" {...props}>
            <SidebarHeader className="px-4 py-4 group-data-[collapsible=icon]:px-0">
                <div className="flex h-18 items-center justify-center px-2 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:h-12 group-data-[collapsible=icon]:w-12 group-data-[collapsible=icon]:px-0">
                    <img
                        src="/logo.avif"
                        alt="AZ Sports"
                        className="hidden size-11 shrink-0 object-contain group-data-[collapsible=icon]:block"
                    />
                    <img src="/logo.avif" alt="AZ Sports" className="h-16 w-full object-contain group-data-[collapsible=icon]:hidden" />
                </div>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={navMain} user={user} />
            </SidebarContent>
            <SidebarFooter>
                <NavUser user={user} />
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
    )
}
