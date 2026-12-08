import { useAppForm } from '@/components/shared/forms/form-context'
import { Button } from '@/components/ui/button'
import { LockKeyhole, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { z } from 'zod'

const passwordSchema = z
    .object({
        password: z.string().min(8, 'Use at least 8 characters'),
        confirmPassword: z.string().min(1, 'Confirm your new password'),
    })
    .refine((values) => values.password === values.confirmPassword, {
        message: 'Passwords do not match',
        path: ['confirmPassword'],
    })

export function ChangePasswordUI({ onSave }: { onSave: (password: string) => Promise<void> }) {
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmation, setShowConfirmation] = useState(false)
    const form = useAppForm({
        defaultValues: { password: '', confirmPassword: '' },
        validators: { onChange: passwordSchema },
        onSubmit: async ({ value }) => onSave(value.password),
    })

    const VisibilityToggle = ({ visible, onToggle, label }: { visible: boolean; onToggle: () => void; label: string }) => (
        <Button type="button" variant="ghost" size="icon" aria-label={label} onClick={onToggle}>
            {visible ? <Eye className="size-4" /> : <EyeOff className="size-4" />}
        </Button>
    )

    return (
        <div className="flex w-full flex-col gap-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Change Password</h1>
            <div className="w-full max-w-3xl rounded-xl border border-border/80 bg-card p-5 sm:p-6">
                <form
                    className="flex flex-col gap-4"
                    autoComplete="off"
                    onSubmit={(event) => {
                        event.preventDefault()
                        form.handleSubmit()
                    }}
                >
                    <form.AppField name="password">
                        {(field) => (
                            <field.FormInput
                                type={showPassword ? 'text' : 'password'}
                                label="New Password"
                                placeholder="Enter a new password"
                                autoComplete="new-password"
                                icon={<LockKeyhole className="size-4" />}
                                iconRight={
                                    <VisibilityToggle
                                        visible={showPassword}
                                        onToggle={() => setShowPassword((value) => !value)}
                                        label="Toggle new password visibility"
                                    />
                                }
                            />
                        )}
                    </form.AppField>
                    <form.AppField name="confirmPassword">
                        {(field) => (
                            <field.FormInput
                                type={showConfirmation ? 'text' : 'password'}
                                label="Confirm Password"
                                placeholder="Confirm your new password"
                                autoComplete="new-password"
                                icon={<LockKeyhole className="size-4" />}
                                iconRight={
                                    <VisibilityToggle
                                        visible={showConfirmation}
                                        onToggle={() => setShowConfirmation((value) => !value)}
                                        label="Toggle password confirmation visibility"
                                    />
                                }
                            />
                        )}
                    </form.AppField>
                    <form.AppForm>
                        <form.FormSubmit label="Save" className="h-10 w-full sm:w-56" />
                    </form.AppForm>
                </form>
            </div>
        </div>
    )
}
