import type { CompanyProfile, JourneyMilestone } from '@/types/company-information'

const journeyMilestones: JourneyMilestone[] = [
    {
        id: 1,
        date: 'January, 2005',
        title: 'A Dream That Started at Home',
        description:
            'With nothing but two people, a single desk, and a shared vision, we began building something we believed could make a difference.',
        side: 'right',
        visual: 'team-gallery',
        media: [1, 2, 3, 4, 5].map((index) => ({
            src: `https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=220&q=80&sig=${index}`,
            alt: `Team moment ${index}`,
        })),
    },
    {
        id: 2,
        date: 'June, 2010',
        title: 'First Big Win',
        description:
            'We delivered our first major projects, transforming a small idea into a real business. Clients noticed our dedication, and word spread quickly.',
        side: 'left',
        visual: 'project-wins',
        callouts: [
            { icon: 'travel', title: 'South Airlines', description: 'Online flight booking' },
            { icon: 'health', title: 'Healthcare mobile app', description: 'Online doctor appointments' },
        ],
    },
    {
        id: 3,
        date: 'May, 2015',
        title: 'Recognised & Featured',
        description:
            'Our consistent quality brought attention. We were featured in tech media and earned our first award, boosting our confidence to aim even higher.',
        side: 'right',
        visual: 'recognition',
    },
    {
        id: 4,
        date: 'January, 2017',
        title: 'Launching Our 2 Products',
        description:
            'What began in a home finally found a real address. We opened our first office, a space filled with energy, ideas, and the start of our growing culture.',
        side: 'left',
        visual: 'products',
        products: ['FlyonUI', 'Shadcn Studio'],
    },
    {
        id: 5,
        date: 'June, 2026',
        title: 'A Team of 20+ Innovators',
        description:
            'Our family grew beyond expectations. With 50+ skilled developers, designers, and strategists, we began delivering digital solutions across global markets.',
        side: 'right',
        visual: 'team-growth',
        team: [1, 2, 3, 4].map((index) => ({ name: `Team member ${index}`, image: `https://i.pravatar.cc/150?img=${index + 10}` })),
    },
]

export const companyInformationApi = {
    profile: async (): Promise<CompanyProfile> => ({
        name: 'WS Digital Construction',
        tagline: 'Precision 3D Reality Capture, Digital Twins & Construction Documentation',
        overview:
            'WS Digital Construction delivers end-to-end reality capture, Matterport 3D virtual tours, laser-verified site measurements, and structured progress documentation for commercial, healthcare, and residential developments across Texas.',
        logoSrc: '/company/ws-digital-construction.png',
        contact: {
            email: 'projects@wsconstruction.com',
            phone: '+1 (512) 555-0194',
            address: '800 Congress Ave, Suite 1400, Austin, TX 78701',
        },
        services: ['3D Scans', 'Progress Photos', 'Documents & Files', 'Documentation'],
    }),
    journey: async (): Promise<JourneyMilestone[]> => {
        await new Promise((resolve) => setTimeout(resolve, 200))
        return journeyMilestones
    },
}
