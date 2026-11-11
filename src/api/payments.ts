import type { Payment } from '@/types/payment'

const mockPayments: Payment[] = [
    {
        id: 1,
        orderId: 1001,
        userName: 'Sarah Johnson',
        item: 'Classic White T-shirt',
        amount: '$89.00',
        method: 'Card',
        date: '2026-08-04',
        status: 'Paid',
    },
    {
        id: 2,
        orderId: 1002,
        userName: 'Mike Chen',
        item: 'Performance Training Top',
        amount: '$74.00',
        method: 'Apple Pay',
        date: '2026-08-04',
        status: 'Paid',
    },
    {
        id: 3,
        orderId: 1003,
        userName: 'Emma Wilson',
        item: 'AZ Sports Hoodie',
        amount: '$120.00',
        method: 'Card',
        date: '2026-08-03',
        status: 'Pending',
    },
    {
        id: 4,
        orderId: 1004,
        userName: 'James Brown',
        item: 'Running Shorts',
        amount: '$45.00',
        method: 'Google Pay',
        date: '2026-08-03',
        status: 'Paid',
    },
    {
        id: 5,
        orderId: 1005,
        userName: 'Aisha Patel',
        item: 'Training Essentials Bundle',
        amount: '$160.00',
        method: 'Card',
        date: '2026-08-02',
        status: 'Paid',
    },
    {
        id: 6,
        orderId: 1006,
        userName: 'Carlos Rivera',
        item: 'Classic White T-shirt',
        amount: '$89.00',
        method: 'Card',
        date: '2026-08-02',
        status: 'Failed',
    },
    {
        id: 7,
        orderId: 1007,
        userName: 'Lisa Kim',
        item: 'AZ Sports Cap',
        amount: '$35.00',
        method: 'Apple Pay',
        date: '2026-08-01',
        status: 'Paid',
    },
    {
        id: 8,
        orderId: 1008,
        userName: 'Omar Hassan',
        item: 'Performance Training Top',
        amount: '$74.00',
        method: 'Card',
        date: '2026-08-01',
        status: 'Pending',
    },
]

export const paymentApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((resolve) => setTimeout(resolve, 350))
        return {
            data: mockPayments,
            meta: { page: 1, limit: 10, total: mockPayments.length, totalPages: 1 },
        }
    },
    getById: async (id: number) => {
        await new Promise((resolve) => setTimeout(resolve, 350))
        return { data: mockPayments.find((payment) => payment.id === id) }
    },
}

export const PAYMENTS = mockPayments

export function getPaymentById(id: number): Payment | undefined {
    return mockPayments.find((payment) => payment.id === id)
}
