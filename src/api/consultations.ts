import type { ConsultationRequest } from '@/types/consultation'

const requests: ConsultationRequest[] = [
    {
        id: 'consultation-1',
        fullName: 'Jordan Lee',
        workEmail: 'jordan.lee@northstarbuild.com',
        company: 'Northstar Build Co.',
        primaryService: '3D Scanning',
        details: 'Looking to document an existing commercial property before renovation.',
        timeline: 'Within 2 months',
        milestones: 'Site capture, point cloud delivery, renovation handoff',
    },
    {
        id: 'consultation-2',
        fullName: 'Morgan Patel',
        workEmail: 'morgan@ridgewayprojects.com',
        company: 'Ridgeway Projects',
        primaryService: 'Construction Documentation',
        details: 'Need progress documentation across multiple active sites.',
    },
]

export const consultationsApi = {
    list: async (): Promise<ConsultationRequest[]> => requests.map((request) => ({ ...request })),
}
