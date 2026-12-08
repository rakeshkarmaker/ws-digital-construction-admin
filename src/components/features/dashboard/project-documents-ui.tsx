import { useMemo, useState } from 'react'
import { Download, Eye, Search } from 'lucide-react'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { ProjectDocument } from '@/types/dashboard'

export interface ProjectDocumentsUIProps {
    projectId: string
    projectName?: string
    category?: string
    documents?: ProjectDocument[]
    isLoading?: boolean
    onDownload: (document: ProjectDocument) => void
}

export function ProjectDocumentsUI({ projectName, documents = [], isLoading = false, onDownload }: ProjectDocumentsUIProps) {
    const [search, setSearch] = useState('')
    const [preview, setPreview] = useState<ProjectDocument | null>(null)
    const visibleDocuments = useMemo(() => {
        const value = search.trim().toLowerCase()
        return documents.filter(
            (document) => !value || `${document.name} ${document.fileType} ${document.projectName}`.toLowerCase().includes(value),
        )
    }, [documents, search])

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-7 overflow-hidden pb-10">
            <div className="relative w-full max-w-sm">
                <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search documents"
                    aria-label="Search documents"
                    className="h-12 rounded-xl border-border/70 bg-card pl-4 pr-11"
                />
                <Search className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            </div>

            <StaggerItem>
                <Card className="overflow-hidden rounded-2xl border-border/60 bg-card shadow-sm">
                    <CardContent className="p-0">
                        <Skeleton loading={isLoading}>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader className="bg-muted/60">
                                        <TableRow>
                                            <TableHead className="min-w-56">Document Name</TableHead>
                                            <TableHead className="min-w-44">Project</TableHead>
                                            <TableHead>File Type</TableHead>
                                            <TableHead>Size</TableHead>
                                            <TableHead className="min-w-36">Upload Date</TableHead>
                                            <TableHead className="w-24">Action</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {visibleDocuments.map((document) => (
                                            <TableRow key={document.id}>
                                                <TableCell className="font-medium text-foreground">{document.name}</TableCell>
                                                <TableCell className="text-muted-foreground">
                                                    {projectName ?? document.projectName}
                                                </TableCell>
                                                <TableCell>
                                                    <span className="rounded-md bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">
                                                        {document.fileType}
                                                    </span>
                                                </TableCell>
                                                <TableCell className="text-muted-foreground">{document.size}</TableCell>
                                                <TableCell className="text-muted-foreground">{document.uploadDate}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Preview ${document.name}`}
                                                            onClick={() => setPreview(document)}
                                                        >
                                                            <Eye />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={`Download ${document.name}`}
                                                            onClick={() => onDownload(document)}
                                                        >
                                                            <Download />
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {!visibleDocuments.length && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="py-12 text-center text-muted-foreground">
                                                    No documents match your search.
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </Skeleton>
                    </CardContent>
                </Card>
            </StaggerItem>

            <Dialog open={preview !== null} onOpenChange={(open) => !open && setPreview(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{preview?.name ?? 'Document preview'}</DialogTitle>
                    </DialogHeader>
                    {preview && (
                        <div className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/40 p-5">
                            <p className="font-medium text-foreground">
                                {preview.fileType} · {preview.size}
                            </p>
                            <p className="text-sm leading-6 text-muted-foreground">{preview.summary}</p>
                            <p className="text-sm text-muted-foreground">
                                Uploaded {preview.uploadDate} · {projectName}
                            </p>
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </StaggerContainer>
    )
}
