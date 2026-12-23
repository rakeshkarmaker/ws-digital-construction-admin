/**
 * Single source of truth for module identifiers, paths, and permissions.
 *
 * Each entry owns:
 *  - key:         kebab-case key (used for i18n namespaces, API payloads, permission map)
 *  - path:        the URL the module lives at
 *  - permissions: the set of permission keys valid for this module
 *
 * Order in MODULES = order in the sidebar / role matrix / form-module-map.
 *
 * To add a module:
 *   1. Add an entry here (key, path, permissions).
 *   2. Create a route file at the matching `path` under `src/routes/__main/`.
 *   3. Add an icon for it in `src/lib/module-icons.tsx`.
 *
 * Consumers (all derived — never duplicate the list elsewhere):
 *   - `nav-main.tsx`              → sidebar links (derived from `MODULE_KEYS`)
 *   - `__main/route.tsx`          → breadcrumb labels
 *   - `form-module-map.tsx`       → role permission matrix
 *   - `permission.tsx`            → hasRoutePermission
 */

// ---------- 1. Canonical permission keys (kebab-case, API-friendly) ----------
export const COMMON_PERMISSIONS = ['create', 'read', 'update', 'delete'] as const
export type PermissionKey = (typeof COMMON_PERMISSIONS)[number]

// ---------- 2. Module registry ----------
export const MODULES = {
    dashboard: {
        title: 'Dashboard',
        path: '/',
        description: 'Review your projects, 3D scans, and construction documentation.',
        permissions: ['read'] as const,
    },
    companies: {
        title: 'Companies',
        path: '/companies',
        description: 'Manage construction companies and their contacts.',
        permissions: COMMON_PERMISSIONS,
    },
    consultations: {
        title: 'Consultation Requests',
        path: '/consultations',
        description: 'Review incoming consultation requests.',
        permissions: ['read'] as const,
    },
    projects: {
        title: 'All Projects',
        path: '/projects',
        description: 'Manage all registered projects and their activities.',
        permissions: COMMON_PERMISSIONS,
    },
    permissions: {
        title: 'Permissions',
        path: '/permissions',
        description: 'Manage roles and module access.',
        permissions: COMMON_PERMISSIONS,
    },
    'user-management': {
        title: 'User Management',
        path: '/user-management',
        description: 'Manage employee accounts and role assignments.',
        permissions: COMMON_PERMISSIONS,
    },
    profile: {
        title: 'Profile',
        path: '/profile',
        description: 'Manage your name, email address, and profile photo.',
        permissions: ['read', 'update'] as const,
    },
    'change-password': {
        title: 'Change Password',
        path: '/change-password',
        description: 'Change your account password.',
        permissions: ['read', 'update'] as const,
    },
    support: {
        title: 'Help & Support',
        path: '/support',
        description: 'Find support contact details and expected response times.',
        permissions: ['read'] as const,
    },
    notifications: {
        title: 'Notifications',
        path: '/notifications',
        description: 'Review project, scan, document, and progress photo updates.',
        permissions: ['read', 'create', 'update', 'delete'] as const,
    },
} as const

// ---------- 3. Types ----------
export type ModuleKey = keyof typeof MODULES
export type ModuleConfig<TModule extends ModuleKey = ModuleKey> = (typeof MODULES)[TModule]
export type ModulePath<TModule extends ModuleKey = ModuleKey> = (typeof MODULES)[TModule]['path']
export type ModulePermission<TModule extends ModuleKey = ModuleKey> = (typeof MODULES)[TModule]['permissions'][number]

// ---------- 4. Iteration / lookup helpers ----------
export const MODULE_KEYS = Object.keys(MODULES) as ModuleKey[]

export const WORKSPACE_MODULE_KEYS = MODULE_KEYS.filter((key) => key !== 'permissions' && key !== 'user-management')

export const getWorkspaceActions = (key: ModuleKey): readonly PermissionKey[] =>
    key === 'notifications' ? ['read'] : MODULES[key].permissions

export const getModule = <TModule extends ModuleKey>(key: TModule): (typeof MODULES)[TModule] => MODULES[key]

export const getModuleByPath = (path: string): ModuleKey | undefined => MODULE_KEYS.find((key) => MODULES[key].path === path)
