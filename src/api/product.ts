import type { Product } from '@/types/product'

let mockProducts: Product[] = [
    {
        id: 1,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Active',
    },
    {
        id: 2,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Women',
        price: 45,
        status: 'Active',
    },
    {
        id: 3,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Kids',
        price: 45,
        status: 'Low Stock',
    },
    {
        id: 4,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Active',
    },
    {
        id: 5,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Women',
        price: 45,
        status: 'Active',
    },
    {
        id: 6,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Active',
    },
    {
        id: 7,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Active',
    },
    {
        id: 8,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Low Stock',
    },
    {
        id: 9,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Women',
        price: 45,
        status: 'Active',
    },
    {
        id: 10,
        title: 'Classic White T-shirt',
        image: 'https://placehold.co/80x80/f3f4f6/666666?text=TS',
        sku: 'TS001',
        category: 'Men',
        price: 45,
        status: 'Active',
    },
]

export const productApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockProducts,
            meta: { page: 1, limit: 10, total: mockProducts.length, totalPages: 1 },
        }
    },
    create: async (payload: Omit<Product, 'id'>) => {
        await new Promise((r) => setTimeout(r, 500))
        const newProduct: Product = { id: Date.now(), ...payload }
        mockProducts = [...mockProducts, newProduct]
        return { data: newProduct }
    },
    update: async (id: number, payload: Partial<Product>) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockProducts.findIndex((p) => p.id === id)
        if (index !== -1) {
            mockProducts[index] = { ...mockProducts[index], ...payload }
        }
        return { data: mockProducts[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        mockProducts = mockProducts.filter((p) => p.id !== id)
    },
    bulkDelete: async (ids: number[]) => {
        await new Promise((r) => setTimeout(r, 400))
        mockProducts = mockProducts.filter((p) => !ids.includes(p.id))
    },
    bulkUpdateStatus: async (ids: number[], status: Product['status']) => {
        await new Promise((r) => setTimeout(r, 400))
        mockProducts = mockProducts.map((p) => (ids.includes(p.id) ? { ...p, status } : p))
    },
}

// Synchronous exports for direct access (used by routes)
export const PRODUCTS = mockProducts

export function getProductById(id: number): Product | undefined {
    return mockProducts.find((p) => p.id === id)
}

export function createProduct(data: Omit<Product, 'id'>): Product {
    const newProduct = { id: Date.now(), ...data }
    mockProducts = [...mockProducts, newProduct]
    return newProduct
}

export function updateProduct(id: number, data: Partial<Product>): Product | undefined {
    const index = mockProducts.findIndex((p) => p.id === id)
    if (index !== -1) {
        mockProducts[index] = { ...mockProducts[index], ...data }
        return mockProducts[index]
    }
    return undefined
}

export function deleteProduct(id: number): boolean {
    const initialLength = mockProducts.length
    mockProducts = mockProducts.filter((p) => p.id !== id)
    return mockProducts.length !== initialLength
}
