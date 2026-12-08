import { authApi } from '@/api/auth'
import { ChangePasswordUI } from '@/components/features/account'
import { createFileRoute } from '@tanstack/react-router'
import { toast } from 'sonner'

export const Route = createFileRoute('/__main/change-password')({
    component: ChangePasswordRoute,
})

function ChangePasswordRoute() {
    const handleSave = async (password: string) => {
        await authApi.changePassword(password)
        toast.success('Password updated')
    }

    return <ChangePasswordUI onSave={handleSave} />
}
