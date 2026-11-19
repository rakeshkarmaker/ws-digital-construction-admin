export interface Provider {
    id: number
    name: string
    image: string
    businessName: string
    joinDate: string
    subscription: 'Free' | 'Premium'
    status: 'Active' | 'Suspended'
    email?: string
    phone?: string
}
