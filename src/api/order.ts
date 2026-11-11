import type { Order } from '@/types/order'

let mockOrders: Order[] = [
    {
        id: 1001,
        userName: 'Sarah Johnson',
        email: 'sarahj@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1002,
        userName: 'Mike Chen',
        email: 'mikec@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Pending',
    },
    {
        id: 1003,
        userName: 'Emma Wilson',
        email: 'emmaw@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Canceled',
    },
    {
        id: 1004,
        userName: 'James Brown',
        email: 'jamesb@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Unpaid',
        status: 'Delivered',
    },
    {
        id: 1005,
        userName: 'Omar Hassan',
        email: 'omarh@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1006,
        userName: 'Lisa Kim',
        email: 'lisak@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1007,
        userName: 'Carlos Rivera',
        email: 'carlosr@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1008,
        userName: 'Aisha Patel',
        email: 'aishap@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1009,
        userName: 'James Brown',
        email: 'jamesb2@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Unpaid',
        status: 'Pending',
    },
    {
        id: 1010,
        userName: 'Emma Wilson',
        email: 'emmaw2@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1011,
        userName: 'Sarah Johnson',
        email: 'sarahj2@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
    {
        id: 1012,
        userName: 'Mike Chen',
        email: 'mikec2@gmail.com',
        orderDate: '2026-07-24',
        price: 45,
        paymentStatus: 'Paid',
        status: 'Delivered',
    },
]

export const orderApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockOrders,
            meta: { page: 1, limit: 10, total: mockOrders.length, totalPages: 1 },
        }
    },
    create: async (payload: Omit<Order, 'id'>) => {
        await new Promise((r) => setTimeout(r, 500))
        const newOrder: Order = { id: Date.now(), ...payload }
        mockOrders = [...mockOrders, newOrder]
        return { data: newOrder }
    },
    update: async (id: number, payload: Partial<Order>) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockOrders.findIndex((o) => o.id === id)
        if (index !== -1) {
            mockOrders[index] = { ...mockOrders[index], ...payload }
        }
        return { data: mockOrders[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        mockOrders = mockOrders.filter((o) => o.id !== id)
    },
    bulkDelete: async (ids: number[]) => {
        await new Promise((r) => setTimeout(r, 400))
        mockOrders = mockOrders.filter((o) => !ids.includes(o.id))
    },
    bulkUpdateStatus: async (ids: number[], status: Order['status']) => {
        await new Promise((r) => setTimeout(r, 400))
        mockOrders = mockOrders.map((o) => (ids.includes(o.id) ? { ...o, status } : o))
    },
}

// Synchronous exports for direct access (used by routes)
export const ORDERS = mockOrders

export function getOrderById(id: number): Order | undefined {
    return mockOrders.find((o) => o.id === id)
}

export function createOrder(data: Omit<Order, 'id'>): Order {
    const newOrder = { id: Date.now(), ...data }
    mockOrders = [...mockOrders, newOrder]
    return newOrder
}

export function updateOrder(id: number, data: Partial<Order>): Order | undefined {
    const index = mockOrders.findIndex((o) => o.id === id)
    if (index !== -1) {
        mockOrders[index] = { ...mockOrders[index], ...data }
        return mockOrders[index]
    }
    return undefined
}

export function deleteOrder(id: number): boolean {
    const initialLength = mockOrders.length
    mockOrders = mockOrders.filter((o) => o.id !== id)
    return mockOrders.length !== initialLength
}
