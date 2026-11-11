import type { Category } from '@/types/category'

let mockCategories: Category[] = [
    { id: 1, name: 'Men', image: 'https://placehold.co/60x60/f3f4f6/666666?text=M', productCount: 245, status: 'Active' },
    { id: 2, name: 'Women', image: 'https://placehold.co/60x60/f3f4f6/666666?text=W', productCount: 100, status: 'Active' },
    { id: 3, name: 'Kids', image: 'https://placehold.co/60x60/f3f4f6/666666?text=K', productCount: 150, status: 'Active' },
    { id: 4, name: 'Footwear', image: 'https://placehold.co/60x60/f3f4f6/666666?text=F', productCount: 85, status: 'Active' },
    { id: 5, name: 'Accessories', image: 'https://placehold.co/60x60/f3f4f6/666666?text=A', productCount: 62, status: 'Inactive' },
]

export const categoryApi = {
    list: async (_params?: Record<string, string | number | boolean | undefined>) => {
        await new Promise((r) => setTimeout(r, 500))
        return {
            data: mockCategories,
            meta: { page: 1, limit: 10, total: mockCategories.length, totalPages: 1 },
        }
    },
    create: async (payload: Omit<Category, 'id'>) => {
        await new Promise((r) => setTimeout(r, 500))
        const newCategory: Category = { id: Date.now(), ...payload }
        mockCategories = [...mockCategories, newCategory]
        return { data: newCategory }
    },
    update: async (id: number, payload: Partial<Category>) => {
        await new Promise((r) => setTimeout(r, 500))
        const index = mockCategories.findIndex((c) => c.id === id)
        if (index !== -1) {
            mockCategories[index] = { ...mockCategories[index], ...payload }
        }
        return { data: mockCategories[index] }
    },
    delete: async (id: number) => {
        await new Promise((r) => setTimeout(r, 500))
        mockCategories = mockCategories.filter((c) => c.id !== id)
    },
    bulkDelete: async (ids: number[]) => {
        await new Promise((r) => setTimeout(r, 400))
        mockCategories = mockCategories.filter((c) => !ids.includes(c.id))
    },
    bulkUpdateStatus: async (ids: number[], status: Category['status']) => {
        await new Promise((r) => setTimeout(r, 400))
        mockCategories = mockCategories.map((c) => (ids.includes(c.id) ? { ...c, status } : c))
    },
}

// Synchronous exports for direct access (used by routes)
export const CATEGORIES = mockCategories

export function getCategoryById(id: number): Category | undefined {
    return mockCategories.find((c) => c.id === id)
}

export function createCategory(data: Omit<Category, 'id'>): Category {
    const newCategory = { id: Date.now(), ...data }
    mockCategories = [...mockCategories, newCategory]
    return newCategory
}

export function updateCategory(id: number, data: Partial<Category>): Category | undefined {
    const index = mockCategories.findIndex((c) => c.id === id)
    if (index !== -1) {
        mockCategories[index] = { ...mockCategories[index], ...data }
        return mockCategories[index]
    }
    return undefined
}

export function deleteCategory(id: number): boolean {
    const initialLength = mockCategories.length
    mockCategories = mockCategories.filter((c) => c.id !== id)
    return mockCategories.length !== initialLength
}
