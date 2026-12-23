import { hasModulePermission } from '@/lib/permission'
import { authApi } from '@/api/auth'
import { ProfileUI } from '@/components/features/account'
import { createFileRoute, useRouter } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

export const Route = createFileRoute('/__main/profile')({
    component: ProfileRoute,
})

function ProfileRoute() {
    const { user } = Route.useRouteContext()
    const router = useRouter()
    const queryClient = useQueryClient()
    const actions = hasModulePermission(user, 'profile', 'update')
        ? {
              async saveName(name: string) {
                  try {
                      await authApi.updateProfile(name)
                      await router.invalidate()
                      toast.success('Name updated')
                  } catch (error) {
                      toast.error(error instanceof Error ? error.message : 'Could not update your name.')
                  }
              },
              async savePhoto(file: File | null) {
                  await authApi.updateProfilePhoto(file)
                  await router.invalidate()
                  toast.success(file ? 'Photo updated' : 'Photo removed')
              },
              requestEmailChange: authApi.requestEmailChange,
              async confirmEmailChange(email: string, currentCode: string, newCode: string) {
                  await authApi.confirmEmailChange(email, currentCode, newCode)
                  queryClient.removeQueries()
                  toast.success('Email updated. Sign in with your new address.')
                  await router.navigate({ to: '/signin', replace: true })
              },
          }
        : undefined

    return <ProfileUI user={user} actions={actions} />
}
