import type { Company, CompanyInput } from '@/types/company'

let companies: Company[] = [
    {
        id: 'company-1',
        name: 'Derrick Point Construction Services',
        contact: 'Patty Brooks',
        email: 'patty@abcconstruction.com',
        location: 'Suite 900, Austin, Texas',
        projects: 3,
        status: 'Active',
    },
    {
        id: 'company-2',
        name: 'Nueces Canyon General Contractors',
        contact: 'Gwen Merritt',
        email: 'gwen@meridiancivil.com',
        location: '1750 St, Denver, Colorado',
        projects: 5,
        status: 'Active',
    },
    {
        id: 'company-3',
        name: 'Falcon Ridge Industrial Contractors',
        contact: 'Corey Stokes',
        email: 'mvance@apexstructural.io',
        location: '1750 St, Denver, Colorado',
        projects: 2,
        status: 'Active',
    },
    {
        id: 'company-4',
        name: 'Prairie Rose Construction',
        contact: 'Lorena Gallagher',
        email: 'mvance@apexstructural.io',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-5',
        name: 'Copperas Cove Industrial Contractors',
        contact: 'Sophia Anderson',
        email: 'mvance@apexstructural.io',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-6',
        name: 'Gulfstream Construction Co.',
        contact: 'Corey Stokes',
        email: 'corey@summitbuil.com',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-7',
        name: 'Capitol Structural Engineers',
        contact: 'Lep Draper',
        email: 'dchen@harborlinedev.com',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-8',
        name: 'Texoma Building Group',
        contact: 'Ethan Taylor',
        email: 'ethab@harborlinedev.com',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-9',
        name: 'Stone Gate Construction Co.',
        contact: 'Olivia Wilson',
        email: 'olivia@harborlinedev.com',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
    {
        id: 'company-10',
        name: 'Falcon Ridge Industrial Contractors',
        contact: 'Rosa Vasquez',
        email: 'rosa@redrockind.com',
        location: '1750 St, Denver, Colorado',
        projects: 1,
        status: 'Active',
    },
]

const pause = () => new Promise((resolve) => setTimeout(resolve, 200))

export const companiesApi = {
    list: async (): Promise<Company[]> => {
        await pause()
        return companies.map((company) => ({ ...company }))
    },
    create: async (input: CompanyInput): Promise<Company> => {
        await pause()
        const created = { ...input, id: `company-${crypto.randomUUID()}` }
        companies = [created, ...companies]
        return created
    },
    update: async (id: string, input: CompanyInput): Promise<Company> => {
        await pause()
        const updated = { ...input, id }
        companies = companies.map((company) => (company.id === id ? updated : company))
        return updated
    },
    delete: async (id: string): Promise<void> => {
        await pause()
        companies = companies.filter((company) => company.id !== id)
    },
}
