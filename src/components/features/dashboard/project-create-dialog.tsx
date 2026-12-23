import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { ImagePicker } from '@/components/shared/forms/form-image'
import { Textarea } from '@/components/ui/textarea'
import { RecordField, RecordSelect } from '@/components/features/management/management-ui'
import { PROJECT_STATUSES } from '@/types/project'
import type { ProjectInput, ProjectStatus, ProjectSummary } from '@/types/project'

const maxCoverBytes = 5 * 1024 * 1024
const coverTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif']

type ProjectCreateDialogProps = {
    project?: ProjectSummary
    companies: { id: string; name: string }[]
    canOpenCompanies: boolean
    loading: boolean
    loadError: boolean
    saving: boolean
    error?: string
    onRetry: () => void
    onClose: () => void
    onCreate: (input: ProjectInput, cover?: File) => void
}

export function ProjectCreateDialog({
    project,
    companies,
    canOpenCompanies,
    loading,
    loadError,
    saving,
    error,
    onRetry,
    onClose,
    onCreate,
}: ProjectCreateDialogProps) {
    const [cover, setCover] = useState<{ file: File; preview: string }>()
    const [coverError, setCoverError] = useState('')
    const [removeCover, setRemoveCover] = useState(false)

    useEffect(() => {
        return () => {
            if (cover) URL.revokeObjectURL(cover.preview)
        }
    }, [cover])

    return (
        <Dialog
            open
            onOpenChange={(open) => {
                if (!open && !saving) onClose()
            }}
        >
            <DialogContent showCloseButton={!saving}>
                <DialogHeader>
                    <DialogTitle>{project ? 'Edit project' : 'Add project'}</DialogTitle>
                    <DialogDescription>Enter the project details and select its company.</DialogDescription>
                </DialogHeader>
                {loading ? (
                    <p role="status">Loading companies…</p>
                ) : loadError ? (
                    <div role="alert" className="flex items-center justify-between gap-3">
                        <p>Unable to load companies.</p>
                        <Button variant="outline" onClick={onRetry}>
                            Retry
                        </Button>
                    </div>
                ) : companies.length === 0 ? (
                    <p>
                        Create a company before adding a project.{' '}
                        {canOpenCompanies && (
                            <Link to="/companies" className="font-medium text-primary underline">
                                Open Companies
                            </Link>
                        )}
                    </p>
                ) : (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            if (saving) return
                            const form = new FormData(event.currentTarget)
                            const value = (field: string) => String(form.get(field) ?? '').trim()
                            onCreate(
                                {
                                    name: value('name'),
                                    companyId: value('companyId'),
                                    category: value('category'),
                                    location: value('location'),
                                    status: value('status') as ProjectStatus,
                                    startDate: value('startDate') || null,
                                    endDate: value('endDate') || null,
                                    description: value('description') || null,
                                    removeCover: removeCover ? 'true' : undefined,
                                },
                                cover?.file,
                            )
                        }}
                    >
                        <RecordField name="name" label="Project name" defaultValue={project?.name} maxLength={255} />
                        <RecordSelect
                            name="companyId"
                            label="Company"
                            value={project?.companyId}
                            options={companies.map(({ id, name }) => ({ value: id, label: name }))}
                        />
                        <div className="grid gap-4 sm:grid-cols-2">
                            <RecordField
                                name="category"
                                label="Project type"
                                defaultValue={project?.category ?? undefined}
                                maxLength={255}
                            />
                            <RecordField name="location" label="Location" defaultValue={project?.location ?? undefined} maxLength={255} />
                            <RecordField
                                name="startDate"
                                label="Start date"
                                type="date"
                                defaultValue={project?.startDate ?? undefined}
                                required={false}
                            />
                            <RecordField
                                name="endDate"
                                label="End date"
                                type="date"
                                defaultValue={project?.endDate ?? undefined}
                                required={false}
                            />
                        </div>
                        <RecordSelect
                            name="status"
                            label="Status"
                            value={project?.status ?? 'In progress'}
                            options={PROJECT_STATUSES.map((status) => ({ value: status, label: status }))}
                        />
                        <div className="grid gap-2">
                            <Label htmlFor="project-description">Description</Label>
                            <Textarea
                                id="project-description"
                                name="description"
                                defaultValue={project?.description ?? undefined}
                                maxLength={2000}
                                rows={3}
                            />
                        </div>
                        <ImagePicker
                            label="Cover image"
                            preview={cover?.preview ?? (removeCover ? null : project?.image)}
                            accept={coverTypes.join(',')}
                            disabled={saving}
                            invalid={!!coverError}
                            onSelect={(file) => {
                                if (!coverTypes.includes(file.type) || !file.size || file.size > maxCoverBytes) {
                                    setCoverError('Choose a JPEG, PNG, WebP, AVIF, or GIF image up to 5 MB.')
                                    return
                                }
                                setCoverError('')
                                setRemoveCover(false)
                                setCover({ file, preview: URL.createObjectURL(file) })
                            }}
                            onRemove={() => {
                                setCoverError('')
                                setCover(undefined)
                                setRemoveCover(true)
                            }}
                        />
                        {coverError && (
                            <p className="text-destructive" role="alert">
                                {coverError}
                            </p>
                        )}
                        {error && (
                            <p className="text-destructive" role="alert">
                                {error}
                            </p>
                        )}
                        <div className="flex justify-end gap-2">
                            <Button type="button" variant="outline" disabled={saving} onClick={onClose}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={saving}>
                                {saving ? 'Adding…' : 'Add project'}
                            </Button>
                        </div>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
