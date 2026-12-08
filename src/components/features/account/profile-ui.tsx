import { useAppForm } from '@/components/shared/forms/form-context'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import type { AdminUser } from '@/types/user'
import { Camera, Mail, UserRound } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'
import { z } from 'zod'

const profileSchema = z.object({
    name: z.string().trim().min(1, 'Enter your name'),
    email: z.email('Enter a valid email address'),
})

export function ProfileUI({
    user,
    onSave,
}: {
    user: AdminUser
    onSave: (data: Pick<AdminUser, 'name' | 'email' | 'image'>) => Promise<void>
}) {
    const imageInput = useRef<HTMLInputElement>(null)
    const [image, setImage] = useState(user.image)
    const form = useAppForm({
        defaultValues: { name: user.name, email: user.email },
        validators: { onChange: profileSchema },
        onSubmit: async ({ value }) => onSave({ ...value, image }),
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
                <div className="mx-auto mb-4 w-fit">
                    <button
                        type="button"
                        className="group relative rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                        aria-label="Change profile photo"
                        onClick={() => imageInput.current?.click()}
                    >
                        <Avatar className="size-14">
                            <AvatarImage src={image} alt={`${user.name} profile`} />
                            <AvatarFallback>{initials}</AvatarFallback>
                        </Avatar>
                        <span className="absolute bottom-0 right-0 grid size-5 place-items-center rounded-full bg-muted-foreground text-background ring-2 ring-card">
                            <Camera className="size-3" aria-hidden="true" />
                        </span>
                    </button>
                    <Input
                        ref={imageInput}
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        aria-label="Choose a profile photo"
                        onChange={(event) => {
                            const file = event.target.files?.[0]
                            if (!file) return
                            if (file.size > 2 * 1024 * 1024) {
                                toast.error('Choose an image smaller than 2 MB')
                                event.target.value = ''
                                return
                            }

                            const reader = new FileReader()
                            reader.onload = () => {
                                if (typeof reader.result === 'string') setImage(reader.result)
                            }
                            reader.readAsDataURL(file)
                        }}
                    />
                </div>

                <form
                    className="flex flex-col gap-4"
                    onSubmit={(event) => {
                        event.preventDefault()
                        form.handleSubmit()
                    }}
                >
                    <form.AppField name="name">
                        {(field) => <field.FormInput label="Name" placeholder="Enter your name" icon={<UserRound className="size-4" />} />}
                    </form.AppField>
                    <form.AppField name="email">
                        {(field) => (
                            <field.FormInput type="email" label="Email" placeholder="Enter your email" icon={<Mail className="size-4" />} />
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
