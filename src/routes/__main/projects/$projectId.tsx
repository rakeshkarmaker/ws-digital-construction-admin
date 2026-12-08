import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/__main/projects/$projectId')({
    component: ProjectLayout,
})

function ProjectLayout() {
    return <Outlet />
}
