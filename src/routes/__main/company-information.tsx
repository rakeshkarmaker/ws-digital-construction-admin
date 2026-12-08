import { createFileRoute, redirect } from '@tanstack/react-router'

export const Route = createFileRoute('/__main/company-information')({
    beforeLoad: () => {
        throw redirect({ to: '/companies', replace: true })
    },
})
