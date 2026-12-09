import { LayoutDashboard, FolderKanban, Bell, Headset, Building2, UserRound, LockKeyhole, ShieldCheck, Users, MessageSquareText } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ModuleKey } from './module'

/**
 * Icon mapping for each module. Keyed by ModuleKey so the type system enforces
 * that every module has an icon. Add a new entry here when you add a module.
 */
export const MODULE_ICONS: Record<ModuleKey, LucideIcon> = {
    dashboard: LayoutDashboard,
    projects: FolderKanban,
    companies: Building2,
    consultations: MessageSquareText,
    permissions: ShieldCheck,
    'user-management': Users,
    profile: UserRound,
    'change-password': LockKeyhole,
    support: Headset,
    notifications: Bell,
}
