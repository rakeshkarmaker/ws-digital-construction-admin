import { useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { dashboardApi } from '@/api/dashboard'
import { ProjectPhotosUI } from '@/components/features/dashboard/project-photos-ui'
import type { ProjectPhoto } from '@/types/dashboard'

export const Route = createFileRoute('/__main/projects/$projectId/photos')({
    component: ProjectPhotosRoute,
})

function ProjectPhotosRoute() {
    const { projectId } = Route.useParams()
    const id = Number(projectId)
    const [selectedPhoto, setSelectedPhoto] = useState<ProjectPhoto | null>(null)
    const { data: project, isLoading: projectLoading } = useQuery({ queryKey: ['dashboard', 'project', id], queryFn: () => dashboardApi.project(id) })
    const { data: photos, isLoading: photosLoading } = useQuery({ queryKey: ['dashboard', 'project', id, 'photos'], queryFn: () => dashboardApi.photos(id) })

    return <ProjectPhotosUI projectId={projectId} projectName={project?.name} category={project?.category} photos={photos} isLoading={projectLoading || photosLoading} selectedPhoto={selectedPhoto} onViewPhoto={setSelectedPhoto} onClosePhoto={() => setSelectedPhoto(null)} />
}
