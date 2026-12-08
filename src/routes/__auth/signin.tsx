import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { useState } from 'react'

export const Route = createFileRoute('/__auth/signin')({
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const [showPassword, setShowPassword] = useState(false)

    const signinSchema = z.object({
        email: z.email('Enter your email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    })

    const signIn = useMutation({
        mutationFn: async (payload: { email: string; password: string }) => {
            return authApi.signIn(payload.email, payload.password)
        },
        onSuccess: async () => {
            toast.success('Signed in successfully')
            navigate({ to: '/' })
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const form = useAppForm({
        defaultValues: { email: '', password: '' },
        validators: { onChange: signinSchema },
        onSubmit: async ({ value }) => {
            await signIn.mutateAsync({
                email: value.email,
                password: value.password,
            })
        },
    })

    return (
        <AuthScreen title="Welcome back" description="Sign in to manage your construction projects.">
            <form
                className="flex flex-col gap-5"
                autoComplete="off"
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
            >
                <form.AppField name="email">
                    {(field) => <field.FormInput type="email" label="Email address" placeholder="name@company.com" autoComplete="email" />}
                </form.AppField>

                <form.AppField name="password">
                    {(field) => (
                        <field.FormInput
                            type={showPassword ? 'text' : 'password'}
                            label="Password"
                            iconRight={
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    onClick={() => setShowPassword((shown) => !shown)}
                                >
                                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                                </Button>
                            }
                            placeholder="Enter your password"
                            autoComplete="current-password"
                        />
                    )}
                </form.AppField>

                <div className="flex items-center justify-between py-2">
                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                        <input
                            type="checkbox"
                            className="rounded-sm border-muted-foreground/30 text-primary focus:ring-primary bg-transparent"
                        />
                        Remember me
                    </label>
                    <Link to="/forgot-password" className="text-xs font-semibold text-foreground hover:underline">
                        Forgot password?
                    </Link>
                </div>

                <form.AppForm>
                    <form.FormSubmit label="Sign in" className="h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>
        </AuthScreen>
    )
}
