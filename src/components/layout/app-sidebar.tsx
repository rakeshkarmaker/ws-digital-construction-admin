import * as React from 'react'
import { NavMain } from './nav-main'
import { NavUser } from './nav-user'
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarRail,
} from '@/components/ui/sidebar'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { AdminUser } from '@/types/user'
import { Check, ChevronsUpDown, Plus, Store } from 'lucide-react'
import { toast } from 'sonner'

export function AppSidebar({ user, ...props }: React.ComponentProps<typeof Sidebar> & { user: AdminUser }) {
    const [selectedStore, setSelectedStore] = React.useState('AZ Sports Online')

    const stores = [
        { name: 'AZ Sports Online', type: 'Primary Webstore', active: true },
        { name: 'Flagship Store NY', type: 'Retail POS Outlet', active: false },
        { name: 'West Coast Distribution', type: 'Fulfillment Hub', active: false },
    ]

    return (
        <Sidebar
            collapsible="icon"
            className="top-(--header-height) h-[calc(100svh-var(--header-height))]!"
            {...props}
        >
            <SidebarHeader className="border-b border-sidebar-border/40 pb-2">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <SidebarMenuButton
                                    size="lg"
                                    className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                                    tooltip={selectedStore}
                                >
                                    <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold shadow-sm">
                                        <Store className="size-4" />
                                    </div>
                                    <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                                        <span className="truncate font-semibold text-foreground text-xs">{selectedStore}</span>
                                        <span className="truncate text-[10px] text-muted-foreground">
                                            Store Management
                                        </span>
                                    </div>
                                    <ChevronsUpDown className="ml-auto size-3.5 opacity-50 group-data-[collapsible=icon]:hidden" />
                                </SidebarMenuButton>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-60 rounded-lg" align="start" side="bottom" sideOffset={4}>
                                <DropdownMenuLabel className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                                    Store Environments
                                </DropdownMenuLabel>
                                {stores.map((store) => (
                                    <DropdownMenuItem
                                        key={store.name}
                                        onClick={() => {
                                            setSelectedStore(store.name)
                                            toast.success(`Switched active store context to ${store.name}`)
                                        }}
                                        className="gap-2.5 py-2 cursor-pointer"
                                    >
                                        <div className="flex aspect-square size-7 items-center justify-center rounded-md bg-muted text-foreground">
                                            <Store className="size-3.5" />
                                        </div>
                                        <div className="flex flex-col text-left">
                                            <span className="text-xs font-medium">{store.name}</span>
                                            <span className="text-[10px] text-muted-foreground">{store.type}</span>
                                        </div>
                                        {selectedStore === store.name && (
                                            <Check className="ml-auto size-4 text-primary" />
                                        )}
                                    </DropdownMenuItem>
                                ))}
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onClick={() => toast.info('New store location setup modal')}
                                    className="gap-2.5 py-1.5 cursor-pointer text-muted-foreground"
                                >
                                    <Plus className="size-4" />
                                    <span className="text-xs">Add new store channel</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain user={user} />
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/40">
                <NavUser user={user} />
            </SidebarFooter>

            <SidebarRail />
        </Sidebar>
    )
}
