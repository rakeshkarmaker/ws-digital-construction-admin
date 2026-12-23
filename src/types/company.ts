export type CompanyStatus = 'Active' | 'Inactive'

export type Company = {
    id: string
    name: string
    contact: string
    email: string
    location: string
    readonly projects: number
    status: CompanyStatus
}

export type CompanyInput = Omit<Company, 'id' | 'projects'>
