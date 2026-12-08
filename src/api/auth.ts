import type { AdminUser, AuthSession } from '@/types/user'

const STORAGE_KEY = 'ws-digital-admin-session'

/** Default admin user for mock authentication */
export const MOCK_ADMIN: AdminUser = {
    id: '1',
    name: 'Debra Villar',
    email: 'debra@gmail.com',
    role: 'ADMIN',
    permissions: {
        dashboard: ['read'],
        notifications: ['read', 'create', 'update', 'delete'],
        projects: ['read'],
        companies: ['read', 'create', 'update', 'delete'],
        permissions: ['read', 'create', 'update', 'delete'],
        'user-management': ['read', 'create', 'update', 'delete'],
        profile: ['read', 'update'],
        'change-password': ['read', 'update'],
        support: ['read'],
    },
    image: '/placeholder.jpg',
    phone: '+44 7700 900100',
}

/** Mock manager user with limited permissions */
const managerUser: AdminUser = {
    id: '2',
    name: 'Project Manager',
    email: 'manager@wsconstruction.com',
    role: 'MANAGER',
    permissions: {
        dashboard: ['read'],
        notifications: ['read', 'create'],
        projects: ['read'],
        companies: ['read'],
        profile: ['read', 'update'],
        'change-password': ['read', 'update'],
        support: ['read'],
    },
    image: '',
    phone: '',
}

/** Store of mock users by email */
const mockUsers: Record<string, { password: string; user: AdminUser }> = {
    'debra@gmail.com': { password: 'admin123', user: MOCK_ADMIN },
    'admin@example.com': { password: 'admin123', user: MOCK_ADMIN },
    'manager@wsconstruction.com': { password: 'manager123', user: managerUser },
}

/**
 * Auth API with mock implementation.
 * Replace these functions with real API calls when backend is ready.
 */
export const authApi = {
    /**
     * Sign in with email and password
     */
    signIn: async (email: string, password: string): Promise<AuthSession> => {
        await new Promise((r) => setTimeout(r, 500))

        const record = mockUsers[email]
        if (!record || record.password !== password) {
            throw new Error('Invalid email or password')
        }

        const session: AuthSession = {
            user: record.user,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        }

        localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
        return session
    },

    /**
     * Sign out and clear session
     */
    signOut: async (): Promise<void> => {
        await new Promise((r) => setTimeout(r, 200))
        localStorage.removeItem(STORAGE_KEY)
    },

    /**
     * Get current session from storage
     */
    getSession: async (): Promise<AuthSession | null> => {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return null

        try {
            const session: AuthSession = JSON.parse(raw)
            // Check if session expired
            if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
                localStorage.removeItem(STORAGE_KEY)
                return null
            }
            return session
        } catch {
            localStorage.removeItem(STORAGE_KEY)
            return null
        }
    },

    /**
     * Get current session synchronously (for beforeLoad)
     */
    getSessionSync: (): AuthSession | null => {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return null

        try {
            const session: AuthSession = JSON.parse(raw)
            if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
                localStorage.removeItem(STORAGE_KEY)
                return null
            }
            return session
        } catch {
            localStorage.removeItem(STORAGE_KEY)
            return null
        }
    },

    /**
     * Request password reset (mock)
     */
    forgotPassword: async (_email: string): Promise<{ success: boolean }> => {
        await new Promise((r) => setTimeout(r, 500))
        return { success: true }
    },

    /**
     * Reset password with token (mock)
     */
    resetPassword: async (_token: string, _password: string): Promise<{ success: boolean }> => {
        await new Promise((r) => setTimeout(r, 500))
        return { success: true }
    },

    /**
     * Verify email with code (mock)
     */
    verifyEmail: async (_code: string, _email: string): Promise<{ success: boolean }> => {
        await new Promise((r) => setTimeout(r, 500))
        return { success: true }
    },

    updateProfile: async (profile: Pick<AdminUser, 'name' | 'email' | 'image'>): Promise<AdminUser> => {
        const session = authApi.getSessionSync() ?? {
            user: MOCK_ADMIN,
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        }
        const updatedUser = { ...session.user, ...profile }
        const matchingAccounts = Object.values(mockUsers).filter((account) => account.user.id === updatedUser.id)
        matchingAccounts.forEach((account) => {
            account.user = updatedUser
        })
        if (matchingAccounts[0]) mockUsers[updatedUser.email] = matchingAccounts[0]
        if (updatedUser.id === MOCK_ADMIN.id) Object.assign(MOCK_ADMIN, updatedUser)
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...session, user: updatedUser }))
        return updatedUser
    },

    changePassword: async (password: string): Promise<{ success: boolean }> => {
        await new Promise((r) => setTimeout(r, 350))
        const session = authApi.getSessionSync()
        const accounts = session ? Object.values(mockUsers).filter((record) => record.user.id === session.user.id) : []
        accounts.forEach((account) => {
            account.password = password
        })
        return { success: true }
    },
}
