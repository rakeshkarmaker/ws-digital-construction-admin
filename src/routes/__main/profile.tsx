import { authApi, MOCK_ADMIN } from '@/api/auth'
import { ProfileUI } from '@/components/features/account'
import { useCurrentUser } from '@/hooks/use-auth'
import { createFileRoute } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export const Route = createFileRoute('/__main/profile')({
    component: ProfileRoute,
})

function ProfileRoute() {
    const { user } = useCurrentUser()
    const queryClient = useQueryClient()

    const handleSave = async (profile: { name: string; email: string; image: string }) => {
        const updatedUser = await authApi.updateProfile(profile)
        queryClient.setQueryData(['auth', 'session'], { user: updatedUser })
        toast.success('Profile updated')
    }

    return <ProfileUI user={user ?? MOCK_ADMIN} onSave={handleSave} />
}
