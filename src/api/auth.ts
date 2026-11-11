import type { AdminUser, AuthSession } from '@/types/user'

const STORAGE_KEY = 'az-sports-admin-session'

/** Default admin user for mock authentication */
export const MOCK_ADMIN: AdminUser = {
    id: '1',
    name: 'Debra Villar',
    email: 'debra@gmail.com',
    role: 'ADMIN',
    permissions: {
        dashboard: ['read'],
        'user-management': ['read', 'create', 'update', 'delete'],
        payments: ['read', 'create', 'update', 'delete'],
        notifications: ['read', 'create', 'update', 'delete'],
        products: ['read', 'create', 'update', 'delete'],
        categories: ['read', 'create', 'update', 'delete'],
        orders: ['read', 'create', 'update', 'delete'],
        inventory: ['read', 'create', 'update', 'delete'],
        'dynamic-pricing': ['read', 'create', 'update', 'delete'],
        reports: ['read'],
        settings: ['read', 'update'],
    },
    image: '/placeholder.jpg',
    phone: '+44 7700 900100',
}

/** Mock manager user with limited permissions */
const managerUser: AdminUser = {
    id: '2',
    name: 'AZ Sports Manager',
    email: 'manager@azsports.com',
    role: 'MANAGER',
    permissions: {
        dashboard: ['read'],
        'user-management': ['read'],
        payments: ['read'],
        notifications: ['read', 'create'],
        products: ['read', 'create', 'update'],
        categories: ['read', 'create', 'update'],
        orders: ['read', 'update'],
        inventory: ['read', 'update'],
        'dynamic-pricing': ['read', 'create', 'update'],
        reports: ['read'],
        settings: ['read'],
    },
    image: '',
    phone: '',
}

/** Store of mock users by email */
const mockUsers: Record<string, { password: string; user: AdminUser }> = {
    'debra@gmail.com': { password: 'admin123', user: MOCK_ADMIN },
    'admin@example.com': { password: 'admin123', user: MOCK_ADMIN },
    'manager@azsports.com': { password: 'manager123', user: managerUser },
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
}
