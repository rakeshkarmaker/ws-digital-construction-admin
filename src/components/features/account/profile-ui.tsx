import { useAppForm } from '@/components/shared/forms/form-context'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { AdminUser } from '@/types/user'
import { useMutation } from '@tanstack/react-query'
import { Camera, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

const profileSchema = z.object({
    name: z.string().trim().min(1, 'Enter your name').max(255, 'Use at most 255 characters'),
})
const maxPhotoBytes = 5 * 1024 * 1024
const photoTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

type ProfileActions = {
    saveName: (name: string) => Promise<void>
    savePhoto: (file: File | null) => Promise<void>
    requestEmailChange: (email: string, currentPassword: string) => Promise<void>
    confirmEmailChange: (email: string, currentEmailCode: string, newEmailCode: string) => Promise<void>
}

function EmailChange({ currentEmail, actions }: { currentEmail: string; actions: ProfileActions }) {
    const [open, setOpen] = useState(false)
    const [newEmail, setNewEmail] = useState('')
    const [codeEmail, setCodeEmail] = useState('')
    const request = useMutation({
        gcTime: 0,
        mutationFn: ({ email, password }: { email: string; password: string }) => actions.requestEmailChange(email, password),
        onSuccess: (_, { email }) => {
            setCodeEmail(email)
            request.reset()
        },
    })
    const confirm = useMutation({
        gcTime: 0,
        mutationFn: ({ currentCode, newCode }: { currentCode: string; newCode: string }) =>
            actions.confirmEmailChange(codeEmail, currentCode, newCode),
    })
    const pending = request.isPending || confirm.isPending
    const error = request.error ?? confirm.error

    function resetCodes() {
        setCodeEmail('')
        request.reset()
        confirm.reset()
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                if (!next && pending) return
                setOpen(next)
                if (!next) {
                    setNewEmail('')
                    resetCodes()
                }
            }}
        >
            <DialogTrigger asChild>
                <Button type="button" variant="outline">
                    Change email
                </Button>
            </DialogTrigger>
            <DialogContent showCloseButton={!pending}>
                <DialogHeader>
                    <DialogTitle>Change email address</DialogTitle>
                    <DialogDescription>
                        {codeEmail
                            ? 'Enter the two codes to confirm the change. You’ll sign in again with your new email.'
                            : 'Enter your password to receive confirmation codes at your current and new email addresses.'}
                    </DialogDescription>
                </DialogHeader>

                {codeEmail ? (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            confirm.mutate({
                                currentCode: String(data.get('currentCode')).trim(),
                                newCode: String(data.get('newCode')).trim(),
                            })
                        }}
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="current-email-code">Code sent to {currentEmail}</Label>
                            <Input
                                id="current-email-code"
                                name="currentCode"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{6}"
                                maxLength={6}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new-email-code">Code sent to {codeEmail}</Label>
                            <Input id="new-email-code" name="newCode" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required />
                        </div>
                        {error && (
                            <p role="alert" className="text-sm text-destructive">
                                {error.message}
                            </p>
                        )}
                        <div className="flex flex-wrap justify-end gap-2">
                            <Button type="button" variant="outline" disabled={pending} onClick={resetCodes}>
                                Request new codes
                            </Button>
                            <Button type="submit" disabled={pending}>
                                {pending ? 'Confirming…' : 'Confirm email change'}
                            </Button>
                        </div>
                    </form>
                ) : (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            request.mutate({ email: newEmail.trim().toLowerCase(), password: String(data.get('password')).trim() })
                        }}
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="new-profile-email">New email address</Label>
                            <Input
                                id="new-profile-email"
                                type="email"
                                autoComplete="email"
                                value={newEmail}
                                onChange={(event) => setNewEmail(event.target.value)}
                                maxLength={255}
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="email-change-password">Current password</Label>
                            <Input
                                id="email-change-password"
                                type="password"
                                name="password"
                                autoComplete="current-password"
                                maxLength={4096}
                                required
                            />
                        </div>
                        {error && (
                            <p role="alert" className="text-sm text-destructive">
                                {error.message}
                            </p>
                        )}
                        <Button type="submit" disabled={pending} className="justify-self-end">
                            {pending ? 'Sending…' : 'Send confirmation codes'}
                        </Button>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}

export function ProfileUI({ user, actions }: { user: AdminUser; actions?: ProfileActions }) {
    const photoInput = useRef<HTMLInputElement>(null)
    const photo = useMutation({
        mutationFn: async (file: File | null) => actions?.savePhoto(file),
        onError: (error) => toast.error(error.message),
    })
    const form = useAppForm({
        defaultValues: { name: user.name },
        validators: { onChange: profileSchema },
        onSubmit: async ({ value }) => actions?.saveName(value.name),
    })

    const initials = user.name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')

    return (
        <div className="flex w-full flex-col gap-6">
            <h1 className="text-2xl font-bold tracking-tight text-foreground">Profile</h1>
            <div className="w-full max-w-2xl rounded-xl border border-border/80 bg-card p-5 sm:p-6">
                <div className="flex flex-wrap items-center gap-4 border-b border-border pb-5">
                    <Avatar className="size-16">
                        <AvatarImage src={user.image || undefined} alt={user.name} />
                        <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                    {actions && (
                        <div className="grid gap-2">
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    disabled={photo.isPending}
                                    onClick={() => photoInput.current?.click()}
                                >
                                    <Camera aria-hidden="true" />
                                    {photo.isPending ? 'Saving photo…' : 'Change photo'}
                                </Button>
                                {user.image && (
                                    <Button type="button" variant="ghost" disabled={photo.isPending} onClick={() => photo.mutate(null)}>
                                        Remove photo
                                    </Button>
                                )}
                            </div>
                            <Input
                                ref={photoInput}
                                type="file"
                                accept={photoTypes.join(',')}
                                className="hidden"
                                aria-label="Choose profile photo"
                                onChange={(event) => {
                                    const file = event.target.files?.[0]
                                    event.target.value = ''
                                    if (!file) return
                                    if (!photoTypes.includes(file.type) || !file.size || file.size > maxPhotoBytes) {
                                        toast.error('Choose a JPEG, PNG, WebP, AVIF, or GIF image up to 5 MB.')
                                        return
                                    }
                                    photo.mutate(file)
                                }}
                            />
                            <p className="text-sm text-muted-foreground">Image files up to 5 MB</p>
                        </div>
                    )}
                </div>

                <form
                    className="grid gap-4 py-5"
                    onSubmit={(event) => {
                        event.preventDefault()
                        void form.handleSubmit()
                    }}
                >
                    <form.AppField name="name">
                        {(field) => <field.FormInput label="Name" readOnly={!actions} icon={<UserRound className="size-4" />} />}
                    </form.AppField>
                    <form.AppForm>{actions && <form.FormSubmit label="Save name" className="w-fit" />}</form.AppForm>
                </form>

                <div className="flex flex-wrap items-end gap-3 border-t border-border pt-5">
                    <div className="grid min-w-0 flex-1 gap-2">
                        <Label htmlFor="profile-email">Email address</Label>
                        <Input id="profile-email" type="email" value={user.email} readOnly />
                    </div>
                    {actions && <EmailChange currentEmail={user.email} actions={actions} />}
                </div>
            </div>
        </div>
    )
}
