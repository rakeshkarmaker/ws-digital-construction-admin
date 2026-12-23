import { useFieldContext } from './form-context'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldLabel } from './'
import { Spinner } from '@/components/shared/feedback'
import { deleteImage, resolveImage, uploadImage } from '@/api'
import { Upload, X } from 'lucide-react'
import { useId, useRef, useTransition } from 'react'
import { toast } from 'sonner'

type ImagePickerProps = {
    id?: string
    name?: string
    label: string
    preview?: string | null
    disabled?: boolean
    busy?: boolean
    accept?: string
    invalid?: boolean
    onBlur?: () => void
    onSelect: (file: File) => void
    onRemove: () => void
}

export function ImagePicker({
    id,
    name,
    label,
    preview,
    disabled,
    busy,
    accept = 'image/jpeg,image/png,image/webp',
    invalid,
    onBlur,
    onSelect,
    onRemove,
}: ImagePickerProps) {
    const fallbackId = useId()
    const inputId = id ?? fallbackId
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <Field data-invalid={invalid}>
            <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
            <input
                ref={inputRef}
                id={inputId}
                name={name}
                type="file"
                accept={accept}
                onBlur={onBlur}
                onChange={(event) => {
                    const file = event.target.files?.[0]
                    event.target.value = ''
                    if (file) onSelect(file)
                }}
                aria-invalid={invalid}
                className="sr-only"
                tabIndex={-1}
                disabled={disabled || busy}
            />

            {preview ? (
                <div className="relative h-40 overflow-hidden rounded-md border-2 border-dashed border-primary">
                    <img src={preview} alt={label + ' preview'} className="mx-auto h-full w-auto object-contain" />
                    <Button
                        type="button"
                        variant="secondary"
                        size="icon-sm"
                        onClick={onRemove}
                        className="absolute right-2 top-2"
                        aria-label={'Remove ' + label.toLowerCase()}
                        disabled={disabled || busy}
                    >
                        {busy ? <Spinner /> : <X aria-hidden="true" />}
                    </Button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="flex h-40 w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-primary bg-primary/10 p-6 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60"
                    disabled={disabled || busy}
                >
                    <span className="mb-3 flex size-10 items-center justify-center rounded-full bg-primary/10">
                        {busy ? <Spinner /> : <Upload className="text-primary" aria-hidden="true" />}
                    </span>
                    <span className="text-sm font-medium">{busy ? 'Uploading…' : 'Choose an image'}</span>
                </button>
            )}
        </Field>
    )
}

export function FormImage({ label, folder, disabled, accept }: { label: string; folder?: string; disabled?: boolean; accept?: string }) {
    const field = useFieldContext<string | null>()
    const [busy, startAction] = useTransition()
    const value = field.state.value
    const invalid = field.state.meta.isTouched && !field.state.meta.isValid

    return (
        <>
            <ImagePicker
                id={field.name}
                name={field.name}
                label={label}
                preview={value ? resolveImage(value) : null}
                disabled={disabled}
                busy={busy}
                invalid={invalid}
                accept={accept}
                onBlur={field.handleBlur}
                onSelect={(file) => {
                    startAction(async () => {
                        try {
                            field.handleChange(await uploadImage(file, folder))
                        } catch (error) {
                            toast.error(error instanceof Error ? error.message : 'Upload failed')
                        }
                    })
                }}
                onRemove={() => {
                    if (!value) return
                    startAction(async () => {
                        try {
                            await deleteImage(value)
                            field.handleChange('')
                        } catch (error) {
                            toast.error(error instanceof Error ? error.message : 'Delete failed')
                        }
                    })
                }}
            />
            {invalid && <FieldError errors={field.state.meta.errors} />}
        </>
    )
}
