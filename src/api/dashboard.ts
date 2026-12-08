import type { DashboardOverview, DashboardProject, ProjectDocument, ProjectPhoto, ProjectScan } from '@/types/dashboard'

const recentProjects: DashboardProject[] = [
    { id: 1, name: 'Riverside Tower', category: 'Commercial Building', status: 'In progress', updatedAt: 'Updated November 27, 2026', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=720&q=85', location: 'Austin, Texas', description: 'Twelve-story mixed-use commercial office tower along Lady Bird Lake featuring unitized curtain wall glazing, post-tensioned concrete slabs, and full BIM-to-field Matterport reality capture across every structural tier.', documentation: '<p>Riverside Tower is a twelve-story mixed-use commercial office tower located along Lady Bird Lake in Austin, Texas.</p><p>The project includes unitized curtain wall glazing, post-tensioned concrete slabs, and BIM-to-field Matterport reality capture across every structural tier.</p>', startDate: 'Jun 14, 2026', endDate: 'Jun 14, 2027', updates: [{ id: 1, kind: 'scan', title: 'Exterior scan uploaded for curtain wall verification', detail: 'Drone and terrestrial LiDAR composite scan completed for east and south elevations.', date: 'November 27, 2026' }, { id: 2, kind: 'document', title: 'Construction report published', detail: 'Weekly MEP rough-in and glazing alignment summary signed off by field engineering.', date: 'November 26, 2026' }, { id: 3, kind: 'measurement', title: 'Level 02 measurements finalized', detail: 'As-built interior scan and Suite 204 clearances verified against architectural sheet A2.04.', date: 'November 24, 2026' }] },
    { id: 2, name: 'Green Valley Residence', category: 'Residential', status: 'In progress', updatedAt: 'Updated November 27, 2026', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=720&q=85', location: 'Round Rock, Texas', description: 'A thoughtfully planned residence with generous natural light, landscaped courtyards, and modern finishes.', startDate: 'Aug 02, 2026', endDate: 'Dec 18, 2027', updates: [] },
    { id: 3, name: 'Office Complex', category: 'Commercial Building', status: 'In progress', updatedAt: 'Updated November 26, 2026', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=720&q=85', location: 'Dallas, Texas', description: 'Flexible offices and shared amenities designed around a connected, walkable workplace.', startDate: 'Sep 12, 2026', endDate: 'Mar 20, 2028', updates: [] },
    { id: 4, name: 'Green Valley Residence — Phase II', category: 'Residential', status: 'In progress', updatedAt: 'Updated November 27, 2026', image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=720&q=85', location: 'Round Rock, Texas', description: 'The next phase of the Green Valley community, extending the residential landscape and shared spaces.', startDate: 'Oct 01, 2026', endDate: 'May 15, 2028', updates: [] },
    { id: 5, name: 'Riverside Tower — Fit-out', category: 'Interior', status: 'Completed', updatedAt: 'Updated November 27, 2026', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=720&q=85', location: 'Austin, Texas', description: 'Interior fit-out completed with collaborative meeting rooms and flexible tenant workspaces.', startDate: 'Jan 14, 2026', endDate: 'Oct 30, 2026', updates: [] },
]

const dashboardOverview: DashboardOverview = {
    summary: { totalProjects: 5, activeProjects: 3, completedProjects: 2, scans: 3 },
    recentProjects,
}

const projectScans: ProjectScan[] = [
    { id: 1, level: 'Level 01', projectName: 'Riverside Tower', date: 'November 20, 2026', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=720&q=85' },
    { id: 2, level: 'Level 02', projectName: 'Riverside Tower', date: 'November 25, 2026', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=720&q=85' },
    { id: 3, level: 'Level 03', projectName: 'Riverside Tower', date: 'November 27, 2026', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=720&q=85' },
    { id: 4, level: 'Level 04', projectName: 'Riverside Tower', date: 'November 20, 2026', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=720&q=85' },
]

const projectPhotos: ProjectPhoto[] = [
    { id: 1, level: 'Level 01', projectName: 'Riverside Tower', date: 'November 20, 2026', image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85' },
    { id: 2, level: 'Level 02', projectName: 'Riverside Tower', date: 'November 25, 2026', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85' },
    { id: 3, level: 'Level 03', projectName: 'Riverside Tower', date: 'November 27, 2026', image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=85' },
    { id: 4, level: 'Level 04', projectName: 'Riverside Tower', date: 'November 20, 2026', image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=85' },
    { id: 5, level: 'Level 05', projectName: 'Riverside Tower', date: 'November 25, 2026', image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=85' },
]

const projectDocuments: ProjectDocument[] = [
    { id: 1, name: 'Floor Plan.pdf', projectName: 'Riverside Tower', fileType: 'PDF', size: '4.8 MB', uploadDate: 'Jun 14, 2026', summary: 'Architectural floor plan for the Riverside Tower project.' },
    { id: 2, name: 'Construction Report.pdf', projectName: 'Riverside Tower', fileType: 'PDF', size: '4.8 MB', uploadDate: 'July 25, 2026', summary: 'Weekly MEP rough-in and glazing alignment report.' },
    { id: 3, name: 'Site Measurements.xlsx', projectName: 'Riverside Tower', fileType: 'XLSX', size: '4.8 MB', uploadDate: 'Oct 25, 2026', summary: 'Field measurements and site coordination workbook.' },
]

export const dashboardApi = {
    overview: async (): Promise<DashboardOverview> => {
        await new Promise((resolve) => setTimeout(resolve, 350))
        return dashboardOverview
    },
    project: async (id: number) => {
        await new Promise((resolve) => setTimeout(resolve, 250))
        return recentProjects.find((project) => project.id === id)
    },
    updateDocumentation: async (id: number, documentation: string) => {
        await new Promise((resolve) => setTimeout(resolve, 300))
        const project = recentProjects.find((item) => item.id === id)
        if (!project) throw new Error('Project not found')
        project.documentation = documentation
        return project
    },
    scans: async (_projectId: number): Promise<ProjectScan[]> => {
        await new Promise((resolve) => setTimeout(resolve, 250))
        return projectScans
    },
    photos: async (_projectId: number): Promise<ProjectPhoto[]> => {
        await new Promise((resolve) => setTimeout(resolve, 250))
        return projectPhotos
    },
    documents: async (_projectId: number): Promise<ProjectDocument[]> => {
        await new Promise((resolve) => setTimeout(resolve, 250))
        return projectDocuments
    },
}
