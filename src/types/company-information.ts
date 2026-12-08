export type JourneyVisual = 'team-gallery' | 'project-wins' | 'recognition' | 'products' | 'team-growth'

export type JourneyMedia = {
    src: string
    alt: string
}

export type JourneyCallout = {
    icon: 'travel' | 'health'
    title: string
    description: string
}

export type JourneyMilestone = {
    id: number
    date: string
    title: string
    description: string
    side: 'left' | 'right'
    visual: JourneyVisual
    media?: JourneyMedia[]
    callouts?: JourneyCallout[]
    products?: string[]
    team?: { name: string; image: string }[]
}

export type CompanyProfile = {
    name: string
    tagline: string
    overview: string
    logoSrc: string
    contact: {
        email: string
        phone: string
        address: string
    }
    services: string[]
}
