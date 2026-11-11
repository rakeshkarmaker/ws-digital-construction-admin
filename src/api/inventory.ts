import type { Inventory } from '@/types/inventory'

let mockInventory: Inventory[] = [
    {
        id: 1,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Men',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 2,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Women',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 3,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Kids',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 4,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Men',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'Low Stock',
    },
    {
        id: 5,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Women',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 6,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Kids',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 7,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Men',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 8,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Women',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 9,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Kids',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 10,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Men',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 11,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Women',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
    {
        id: 12,
        name: 'Classic White t-shirt',
        sku: 'TS001',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        category: 'Kids',
        unitPrice: 45,
        availableStock: 200,
        processing: 50,
        shipped: 100,
        totalStock: 350,
        status: 'In stock',
    },
]

export const inventoryApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockInventory,
            meta: { page: 1, limit: 10, total: mockInventory.length, totalPages: 1 },
        }
    },
    create: async (payload: Omit<Inventory, 'id'>) => {
        await new Promise((r) => setTimeout(r, 500))
        const newInventory: Inventory = { id: Date.now(), ...payload }
        mockInventory = [...mockInventory, newInventory]
        return { data: newInventory }
    },
    update: async (id: number, payload: Partial<Inventory>) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockInventory.findIndex((i) => i.id === id)
        if (index !== -1) {
            mockInventory[index] = { ...mockInventory[index], ...payload }
        }
        return { data: mockInventory[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        mockInventory = mockInventory.filter((i) => i.id !== id)
    },
}

// Synchronous exports for direct access (used by routes)
export const INVENTORY = mockInventory

export function getInventoryById(id: number): Inventory | undefined {
    return mockInventory.find((i) => i.id === id)
}

export function createInventory(data: Omit<Inventory, 'id'>): Inventory {
    const newInventory = { id: Date.now(), ...data }
    mockInventory = [...mockInventory, newInventory]
    return newInventory
}

export function updateInventory(id: number, data: Partial<Inventory>): Inventory | undefined {
    const index = mockInventory.findIndex((i) => i.id === id)
    if (index !== -1) {
        mockInventory[index] = { ...mockInventory[index], ...data }
        return mockInventory[index]
    }
    return undefined
}

export function deleteInventory(id: number): boolean {
    const initialLength = mockInventory.length
    mockInventory = mockInventory.filter((i) => i.id !== id)
    return mockInventory.length !== initialLength
}
