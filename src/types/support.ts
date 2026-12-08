export type SupportTicket = {
    id: string
    user: string
    issue: string
    date: string
    status: 'Open' | 'Pending' | 'Resolved'
}

export interface SupportInformation {
    email: string
    phone: string
    address: string
    responseTimes: string[]
}
