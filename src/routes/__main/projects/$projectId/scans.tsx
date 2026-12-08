import { createFileRoute, Outlet } from '@tanstack/react-router'

export const Route = createFileRoute('/__main/projects/$projectId/scans')({
    component: ScansLayout,
})

function ScansLayout() {
    return <Outlet />
}
