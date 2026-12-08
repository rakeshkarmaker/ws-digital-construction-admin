import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'

export const Route = createFileRoute('/__auth/signin')({
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()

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
        <div className="w-full flex flex-col gap-6">
            <div className="mb-4 text-center">
                <h1 className="text-2xl font-semibold text-foreground">Welcome to WS Digital Construction</h1>
                <p className="mt-1 text-sm text-muted-foreground">Sign in to manage your construction projects.</p>
            </div>

            <form
                className="flex flex-col gap-5"
                autoComplete="off"
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
            >
                <form.AppField name="email">
                    {(field) => <field.FormInput type="email" label="Email Address" placeholder="Enter Your Email" />}
                </form.AppField>

                <form.AppField name="password">
                    {(field) => (
                        <field.FormInput
                            type="password"
                            label="Password"
                            iconRight={
                                <Button type="button" variant="ghost" size="icon" aria-label="Toggle password visibility">
                                    <EyeOff className="w-4 h-4" />
                                </Button>
                            }
                            placeholder="Type Your password"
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
                        Forget Password
                    </Link>
                </div>

                <form.AppForm>
                    <form.FormSubmit
                        label="Sign in"
                        className="w-full h-12 text-base font-medium rounded-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-md border-none"
                    />
                </form.AppForm>
            </form>
        </div>
    )
}
