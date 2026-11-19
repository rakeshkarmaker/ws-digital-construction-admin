import type { User } from '@/types/user'

let mockUsers: User[] = [
    {
        id: 1,
        name: 'Sarah Johnson',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Sarah',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900123',
        orders: 15,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 2,
        name: 'Mike Chen',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Mike',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900124',
        orders: 10,
        role: 'Moderator',
        verification: 'Unverified',
        status: 'Active',
    },
    {
        id: 3,
        name: 'Emma Wilson',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Emma',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900125',
        orders: 7,
        role: 'User',
        verification: 'Verified',
        status: 'Suspended',
    },
    {
        id: 4,
        name: 'James Brown',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=James',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900126',
        orders: 8,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 5,
        name: 'Aisha Patel',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Aisha',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900127',
        orders: 12,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 6,
        name: 'Carlos Rivera',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Carlos',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900128',
        orders: 15,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 7,
        name: 'Lisa Kim',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Lisa',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900129',
        orders: 18,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 8,
        name: 'Omar Hassan',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Omar',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900130',
        orders: 19,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 9,
        name: 'James Brown',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=James2',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900131',
        orders: 20,
        role: 'User',
        verification: 'Verified',
        status: 'Suspended',
    },
    {
        id: 10,
        name: 'Lisa Kim',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Lisa2',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900132',
        orders: 30,
        role: 'User',
        verification: 'Verified',
        status: 'Suspended',
    },
    {
        id: 11,
        name: 'Omar Hassan',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Omar2',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900133',
        orders: 22,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 12,
        name: 'Aisha Patel',
        image: 'https://api.dicebear.com/7.x/notionists/svg?seed=Aisha2',
        email: 'sarahj@gmail.com',
        joinDate: '2024-01-15',
        phone: '+44 7700 900134',
        orders: 14,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
]

export const userApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockUsers,
            meta: { page: 1, limit: 10, total: mockUsers.length, totalPages: 1 },
        }
    },
    create: async (payload: Omit<User, 'id'>) => {
        await new Promise((r) => setTimeout(r, 500))
        const newUser: User = { id: Date.now(), ...payload }
        mockUsers = [...mockUsers, newUser]
        return { data: newUser }
    },
    update: async (id: number, payload: Partial<User>) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockUsers.findIndex((u) => u.id === id)
        if (index !== -1) {
            mockUsers[index] = { ...mockUsers[index], ...payload }
        }
        return { data: mockUsers[index] }
    },
    toggleStatus: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockUsers.findIndex((u) => u.id === id)
        if (index !== -1) {
            mockUsers[index] = {
                ...mockUsers[index],
                status: mockUsers[index].status === 'Active' ? 'Suspended' : 'Active',
            }
        }
        return { data: mockUsers[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        mockUsers = mockUsers.filter((u) => u.id !== id)
    },
    bulkDelete: async (ids: number[]) => {
        await new Promise((r) => setTimeout(r, 400))
        mockUsers = mockUsers.filter((u) => !ids.includes(u.id))
    },
    bulkUpdateStatus: async (ids: number[], status: User['status']) => {
        await new Promise((r) => setTimeout(r, 400))
        mockUsers = mockUsers.map((u) => (ids.includes(u.id) ? { ...u, status } : u))
    },
}

// Synchronous exports for direct access (used by routes)
export const USERS = mockUsers

export function getUsers(): User[] {
    return [...mockUsers]
}

export function getUserById(id: number): User | undefined {
    return mockUsers.find((u) => u.id === id)
}

export function createUser(data: Omit<User, 'id'>): User {
    const newUser = { id: Date.now(), ...data }
    mockUsers = [...mockUsers, newUser]
    return newUser
}

export function updateUser(id: number, data: Partial<User>): User | undefined {
    const index = mockUsers.findIndex((u) => u.id === id)
    if (index !== -1) {
        mockUsers[index] = { ...mockUsers[index], ...data }
        return mockUsers[index]
    }
    return undefined
}

export function toggleUserStatus(id: number): User | undefined {
    const index = mockUsers.findIndex((u) => u.id === id)
    if (index !== -1) {
        mockUsers[index] = {
            ...mockUsers[index],
            status: mockUsers[index].status === 'Active' ? 'Suspended' : 'Active',
        }
        return mockUsers[index]
    }
    return undefined
}

export function deleteUser(id: number): boolean {
    const initialLength = mockUsers.length
    mockUsers = mockUsers.filter((u) => u.id !== id)
    return mockUsers.length !== initialLength
}
