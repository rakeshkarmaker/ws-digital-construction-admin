import type { Provider } from '@/types/provider'

let mockProviders: Provider[] = [
    {
        id: 1,
        name: 'Wade Warren',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Wade',
        businessName: 'Smith Plumbing Services',
        joinDate: '2024-01-15',
        subscription: 'Free',
        status: 'Suspended',
        email: 'wade.warren@example.com',
        phone: '+44 7700 900201',
    },
    {
        id: 2,
        name: 'Mike Chen',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Mike',
        businessName: 'BrightFix Home Services',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'mike.chen@example.com',
        phone: '+44 7700 900202',
    },
    {
        id: 3,
        name: 'Emma Wilson',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Emma',
        businessName: 'Elite Home Maintenance',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'emma.wilson@example.com',
        phone: '+44 7700 900203',
    },
    {
        id: 4,
        name: 'James Brown',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=James',
        businessName: 'SmartBuild Services',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'james.brown@example.com',
        phone: '+44 7700 900204',
    },
    {
        id: 5,
        name: 'Aisha Patel',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Aisha',
        businessName: 'PrimeCare Solutions',
        joinDate: '2024-01-15',
        subscription: 'Free',
        status: 'Active',
        email: 'aisha.patel@example.com',
        phone: '+44 7700 900205',
    },
    {
        id: 6,
        name: 'Carlos Rivera',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Carlos',
        businessName: 'Crystal Clear Cleaning',
        joinDate: '2024-01-15',
        subscription: 'Free',
        status: 'Active',
        email: 'carlos.rivera@example.com',
        phone: '+44 7700 900206',
    },
    {
        id: 7,
        name: 'Lisa Kim',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Lisa',
        businessName: 'ShineBright Cleaners',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'lisa.kim@example.com',
        phone: '+44 7700 900207',
    },
    {
        id: 8,
        name: 'Omar Hassan',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Omar',
        businessName: 'PureHome Solutions',
        joinDate: '2024-01-15',
        subscription: 'Free',
        status: 'Suspended',
        email: 'omar.hassan@example.com',
        phone: '+44 7700 900208',
    },
    {
        id: 9,
        name: 'James Brown',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=James2',
        businessName: 'SparklePro Cleaning',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'james.brown2@example.com',
        phone: '+44 7700 900209',
    },
    {
        id: 10,
        name: 'Lisa Kim',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Lisa2',
        businessName: 'FreshSpace Cleaning Co.',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'lisa.kim2@example.com',
        phone: '+44 7700 900210',
    },
    {
        id: 11,
        name: 'Omar Hassan',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Omar2',
        businessName: 'VoltEdge Electrical',
        joinDate: '2024-01-15',
        subscription: 'Free',
        status: 'Suspended',
        email: 'omar.hassan2@example.com',
        phone: '+44 7700 900211',
    },
    {
        id: 12,
        name: 'Aisha Patel',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Aisha2',
        businessName: 'PowerTech Electric',
        joinDate: '2024-01-15',
        subscription: 'Premium',
        status: 'Active',
        email: 'aisha.patel2@example.com',
        phone: '+44 7700 900212',
    },
]

export const providerApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 400))
        return {
            data: mockProviders,
            meta: { page: 1, limit: 10, total: mockProviders.length, totalPages: Math.ceil(mockProviders.length / 10) },
        }
    },
    create: async (payload: Omit<Provider, 'id'>) => {
        await new Promise((r) => setTimeout(r, 400))
        const newProvider: Provider = { id: Date.now(), ...payload }
        mockProviders = [...mockProviders, newProvider]
        return { data: newProvider }
    },
    update: async (id: number, payload: Partial<Provider>) => {
        await new Promise((r) => setTimeout(r, 400))
        const index = mockProviders.findIndex((p) => p.id === id)
        if (index !== -1) {
            mockProviders[index] = { ...mockProviders[index], ...payload }
        }
        return { data: mockProviders[index] }
    },
    toggleStatus: async (id: number) => {
        await new Promise((r) => setTimeout(r, 400))
        const index = mockProviders.findIndex((p) => p.id === id)
        if (index !== -1) {
            mockProviders[index] = {
                ...mockProviders[index],
                status: mockProviders[index].status === 'Active' ? 'Suspended' : 'Active',
            }
        }
        return { data: mockProviders[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 400))
        mockProviders = mockProviders.filter((p) => p.id !== id)
    },
    bulkDelete: async (ids: number[]) => {
        await new Promise((r) => setTimeout(r, 400))
        mockProviders = mockProviders.filter((p) => !ids.includes(p.id))
    },
    bulkUpdateStatus: async (ids: number[], status: Provider['status']) => {
        await new Promise((r) => setTimeout(r, 400))
        mockProviders = mockProviders.map((p) => (ids.includes(p.id) ? { ...p, status } : p))
    },
}

// Synchronous exports for direct access (used by routes/components)
export const PROVIDERS = mockProviders

export function getProviders(): Provider[] {
    return [...mockProviders]
}

export function getProviderById(id: number): Provider | undefined {
    return mockProviders.find((p) => p.id === id)
}

export function createProvider(data: Omit<Provider, 'id'>): Provider {
    const newProvider: Provider = { id: Date.now(), ...data }
    mockProviders = [...mockProviders, newProvider]
    return newProvider
}

export function updateProvider(id: number, data: Partial<Provider>): Provider | undefined {
    const index = mockProviders.findIndex((p) => p.id === id)
    if (index !== -1) {
        mockProviders[index] = { ...mockProviders[index], ...data }
        return mockProviders[index]
    }
    return undefined
}

export function toggleProviderStatus(id: number): Provider | undefined {
    const index = mockProviders.findIndex((p) => p.id === id)
    if (index !== -1) {
        mockProviders[index] = {
            ...mockProviders[index],
            status: mockProviders[index].status === 'Active' ? 'Suspended' : 'Active',
        }
        return mockProviders[index]
    }
    return undefined
}

export function deleteProvider(id: number): boolean {
    const initialLength = mockProviders.length
    mockProviders = mockProviders.filter((p) => p.id !== id)
    return mockProviders.length !== initialLength
}
