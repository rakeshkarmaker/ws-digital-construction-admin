import { lazy, Suspense, useMemo } from 'react'
import { LoaderCircle } from 'lucide-react'
import { StaggerContainer } from '@/components/shared/overview'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'

const JoditEditor = lazy(() => import('jodit-react'))

export interface ProjectDocumentationUIProps {
    projectId: string
    projectName?: string
    category?: string
    content: string
    isLoading?: boolean
    isSaving?: boolean
    onContentChange: (value: string) => void
    onSave: () => void
}

export function ProjectDocumentationUI({
    content,
    isLoading = false,
    isSaving = false,
    onContentChange,
    onSave,
}: ProjectDocumentationUIProps) {
    const editorConfig = useMemo(
        () => ({
            height: 230,
            minHeight: 230,
            maxHeight: 420,
            buttons: ['bold', 'italic', 'underline', '|', 'ul', 'ol', '|', 'align', 'link', '|', 'undo', 'redo'],
            placeholder: 'Write project documentation…',
            showCharsCounter: false,
            showWordsCounter: false,
            showXPathInStatusbar: false,
        }),
        [],
    )

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-7 overflow-hidden pb-10">
            <Skeleton loading={isLoading}>
                <Card className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                    <CardContent className="flex flex-col gap-5 p-4 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold text-foreground">Description</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Keep the project overview and scope current for everyone on the team.
                            </p>
                        </div>
                        <div className="overflow-hidden rounded-xl border border-border/70 bg-background [&_.jodit-container]:border-0 [&_.jodit-container]:bg-background [&_.jodit-toolbar__box]:border-b [&_.jodit-toolbar__box]:border-border [&_.jodit-workplace]:bg-background [&_.jodit-wysiwyg]:text-foreground">
                            <Suspense fallback={<div className="h-[230px] bg-muted" aria-label="Loading editor" />}>
                                <JoditEditor value={content} config={editorConfig} onBlur={onContentChange} />
                            </Suspense>
                        </div>
                        <Button onClick={onSave} disabled={isSaving || isLoading} className="h-11 w-full rounded-xl sm:w-60">
                            {isSaving && <LoaderCircle className="animate-spin" data-icon="inline-start" />}
                            {isSaving ? 'Saving…' : 'Save'}
                        </Button>
                    </CardContent>
                </Card>
            </Skeleton>
        </StaggerContainer>
    )
}
