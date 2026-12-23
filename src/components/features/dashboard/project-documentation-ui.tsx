import { useState } from 'react'
import { TrashConfirm } from '@/components/shared/dialogs'
import { StaggerContainer } from '@/components/shared/overview'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Textarea } from '@/components/ui/textarea'

export type ProjectDocumentationUIProps = {
    projectName?: string
    content: string
    isLoading: boolean
    isSaving: boolean
    onSave?: (content: string) => void
    onDelete?: () => void
}

export function ProjectDocumentationUI({ projectName, content, isLoading, isSaving, onSave, onDelete }: ProjectDocumentationUIProps) {
    const [draft, setDraft] = useState<string>()
    const edited = draft ?? content

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Project Documentation</h1>
                {projectName && <p className="mt-2 text-muted-foreground">{projectName}</p>}
                {onDelete && (
                    <TrashConfirm name="project documentation" title="Delete documentation" onConfirm={onDelete}>
                        <Button variant="destructive" className="mt-3" disabled={isSaving}>
                            Delete documentation
                        </Button>
                    </TrashConfirm>
                )}
            </div>
            <Skeleton loading={isLoading}>
                <Card>
                    <CardContent>
                        {onSave ? (
                            <form
                                className="grid gap-3"
                                onSubmit={(event) => {
                                    event.preventDefault()
                                    onSave(edited)
                                }}
                            >
                                <Label htmlFor="project-documentation">Project notes</Label>
                                <Textarea
                                    id="project-documentation"
                                    rows={10}
                                    maxLength={10000}
                                    value={edited}
                                    onChange={(event) => setDraft(event.target.value)}
                                />
                                <Button className="w-fit" type="submit" disabled={isLoading || isSaving || edited === content}>
                                    {isSaving ? 'Saving…' : 'Save notes'}
                                </Button>
                            </form>
                        ) : (
                            <p className="whitespace-pre-wrap">{content || 'No project notes yet.'}</p>
                        )}
                    </CardContent>
                </Card>
            </Skeleton>
        </StaggerContainer>
    )
}
