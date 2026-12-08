import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authApi } from '@/api/auth'
import { AuthScreen } from '@/components/features/auth/auth-screen'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

const searchSchema = z.object({
    user: z.email(),
    type: z.enum(['signup', 'reset']),
})

export const Route = createFileRoute('/__auth/verification')({
    validateSearch: searchSchema,
    component: RouteComponent,
})

function RouteComponent() {
    const navigate = useNavigate()
    const { user, type } = Route.useSearch()
    const [resendDisabled, setResendDisabled] = useState(false)
    const [countdown, setCountdown] = useState(0)

    useEffect(() => {
        if (countdown > 0) {
            const timer = setTimeout(() => setCountdown(countdown - 1), 1000)
            return () => clearTimeout(timer)
        } else {
            setResendDisabled(false)
        }
    }, [countdown])

    const verifyOtpSchema = z.object({
        otp: z.string().regex(/^\d{6}$/, 'Enter your 6 digit code'),
    })

    const verifySignup = useMutation({
        mutationFn: async (payload: { email: string; otp: string }) => {
            return authApi.verifyEmail(payload.otp, payload.email)
        },
        onSuccess: () => {
            toast.success('Email verified! Welcome aboard.')
            navigate({ to: '/' })
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const verifyReset = useMutation({
        mutationFn: async (payload: { email: string; otp: string }) => {
            return authApi.verifyEmail(payload.otp, payload.email)
        },
        onSuccess: () => {
            toast.success('Code verified. Choose a new password.')
            navigate({ to: '/reset-password', search: { token: 'mock-token-123' } })
        },
        onError: (error: Error) => toast.error(error.message),
    })

    const resend = useMutation({
        mutationFn: async () => {
            await new Promise((resolve) => setTimeout(resolve, 500))
        },
        onSuccess: () => {
            toast.success('A new code has been sent to your email.')
            setResendDisabled(true)
            setCountdown(60)
        },
        onError: () => toast.error('Failed to resend code. Please try again.'),
    })

    const form = useAppForm({
        defaultValues: { otp: '' },
        validators: { onChange: verifyOtpSchema },
        onSubmit: async ({ value }) => {
            const payload = { email: user, otp: value.otp }
            if (type === 'signup') {
                await verifySignup.mutateAsync(payload)
            } else {
                await verifyReset.mutateAsync(payload)
            }
        },
    })

    return (
        <AuthScreen
            title={type === 'reset' ? 'Verify your email' : 'Confirm your email'}
            description={
                <>
                    We sent a 6 digit verification code to <span className="font-medium text-foreground">{user}</span>. Enter it below to
                    continue.
                </>
            }
            footer={
                <p className="text-center">
                    Wrong email?{' '}
                    <Link
                        to={type === 'reset' ? '/forgot-password' : '/signin'}
                        className="font-semibold text-foreground underline-offset-4 hover:underline"
                    >
                        Edit address
                    </Link>
                </p>
            }
        >
            <form
                className="flex flex-col gap-5"
                autoComplete="off"
                onSubmit={(e) => {
                    e.preventDefault()
                    form.handleSubmit()
                }}
            >
                <div className="flex justify-center py-2">
                    <form.AppField name="otp">{(field) => <field.FormInputOtp />}</form.AppField>
                </div>

                <form.AppForm>
                    <form.FormSubmit label="Verify" className="mt-2 h-12 w-full rounded-lg text-base font-medium shadow-sm" />
                </form.AppForm>
            </form>

            <div className="flex flex-col items-center gap-2 text-sm text-muted-foreground">
                {countdown > 0 ? <p>You can request another code in {countdown} sec.</p> : null}
                {countdown === 0 && (
                    <Button
                        type="button"
                        variant="link"
                        onClick={() => resend.mutate()}
                        disabled={resendDisabled || resend.isPending}
                        className="h-auto p-0 font-semibold text-foreground"
                    >
                        {resend.isPending ? 'Sending code…' : 'Resend code'}
                    </Button>
                )}
            </div>
        </AuthScreen>
    )
}
