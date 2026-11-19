import {
    LayoutDashboard,
    UsersRound,
    Settings,
    CreditCard,
    Bell,
    Package,
    Tags,
    ShoppingBag,
    Box,
    Percent,
    BarChart3,
    Repeat,
    Briefcase,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ModuleKey } from './module'

/**
 * Icon mapping for each module. Keyed by ModuleKey so the type system enforces
 * that every module has an icon. Add a new entry here when you add a module.
 */
export const MODULE_ICONS: Record<ModuleKey, LucideIcon> = {
    dashboard: LayoutDashboard,
    'user-management': UsersRound,
    'provider-management': Briefcase,
    payments: CreditCard,
    notifications: Bell,
    settings: Settings,
    products: Package,
    categories: Tags,
    orders: ShoppingBag,
    inventory: Box,
    'dynamic-pricing': Percent,
    reports: BarChart3,
    subscriptions: Repeat,
}
