export type DashboardProjectStatus = 'In progress' | 'Review' | 'Completed'
export type ProjectStatusTab = 'all' | 'active' | 'completed'

export type ProjectUpdate = {
    id: number
    title: string
    detail: string
    date: string
    kind: 'scan' | 'document' | 'measurement'
}

export type ProjectScan = {
    id: number
    level: string
    projectName: string
    date: string
    image: string
}

export type ProjectPhoto = ProjectScan

export type ProjectDocument = {
    id: number
    name: string
    projectName: string
    fileType: string
    size: string
    uploadDate: string
    summary: string
}

export type DashboardProject = {
    id: number
    name: string
    category: string
    status: DashboardProjectStatus
    updatedAt: string
    image: string
    location: string
    description: string
    documentation?: string
    startDate: string
    endDate: string
    updates: ProjectUpdate[]
}

export type DashboardSummary = {
    totalProjects: number
    activeProjects: number
    completedProjects: number
    scans: number
}

export type DashboardOverview = {
    summary: DashboardSummary
    recentProjects: DashboardProject[]
}
