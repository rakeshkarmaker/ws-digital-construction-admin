import type { User } from '@/types/user'

let mockUsers: User[] = [
    {
        id: 1,
        name: 'Anika Brar',
        image: '',
        email: 'anikab@completecorporatewellness.com.au',
        joinDate: '2024-01-15',
        phone: '+61 400 123 456',
        orders: 15,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 2,
        name: 'Raj Doe',
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        email: 'iamrakesh1614@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 234 567',
        orders: 10,
        role: 'Moderator',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 3,
        name: 'Anika Brar',
        image: '',
        email: 'anikabrar25@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 345 678',
        orders: 7,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 4,
        name: 'Kim Holmes',
        image: '',
        email: 'kim.homes7@bigpond.com',
        joinDate: '2024-01-15',
        phone: '+61 400 456 789',
        orders: 8,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 5,
        name: 'Jane',
        image: '',
        email: 'admin@completecorporatewellness.com.au',
        joinDate: '2024-01-15',
        phone: '+61 400 567 890',
        orders: 12,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 6,
        name: 'Mahdi',
        image: '',
        email: 'mahdi.thedreamer@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 678 901',
        orders: 15,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 7,
        name: 'Raj',
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        email: 'rakeshkarmaker@yahoo.com',
        joinDate: '2024-01-15',
        phone: '+61 400 789 012',
        orders: 18,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 8,
        name: 'Dr. Debra Villar',
        image: '',
        email: 'villardebra@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 890 123',
        orders: 19,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
    },
    {
        id: 9,
        name: 'Jane Doe',
        image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        email: 'rakesh.kodevio@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 901 234',
        orders: 20,
        role: 'User',
        verification: 'Verified',
        status: 'Suspended',
    },
    {
        id: 10,
        name: 'Muntasir Ashif',
        image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        email: 'muntasir.office01@gmail.com',
        joinDate: '2024-01-15',
        phone: '+61 400 012 345',
        orders: 30,
        role: 'User',
        verification: 'Verified',
        status: 'Active',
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
