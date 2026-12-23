import { hasModulePermission } from '@/lib/permission'
import { authApi } from '@/api/auth'
import { ChangePasswordUI } from '@/components/features/account'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export const Route = createFileRoute('/__main/change-password')({
    component: ChangePasswordRoute,
})

function ChangePasswordRoute() {
    const { user } = Route.useRouteContext()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const handleSave = async (currentPassword: string, newPassword: string) => {
        try {
            await authApi.changePassword(currentPassword, newPassword)
            queryClient.removeQueries()
            toast.success('Password updated. Sign in with your new password.')
            await navigate({ to: '/signin', replace: true })
        } catch (error) {
            toast.error(error instanceof Error ? error.message : 'Could not change password.')
        }
    }

    return hasModulePermission(user, 'change-password', 'update') ? (
        <ChangePasswordUI onSave={handleSave} />
    ) : (
        <p role="status">Your workspace role does not permit password changes here.</p>
    )
}
