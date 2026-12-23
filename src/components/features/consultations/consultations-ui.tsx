import { useState } from 'react'
import { Copy, ExternalLink, Eye } from 'lucide-react'
import { DataTable } from '@/components/shared/datatables/data-table'
import { PageHeader } from '@/components/shared/overview/page-header'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { ConsultationRequest } from '@/types/consultation'

type Props = {
    rows: ConsultationRequest[]
    loading: boolean
    error: boolean
    onRetry: () => void
}

export function ConsultationsUI({ rows, loading, error, onRetry }: Props) {
    const [selected, setSelected] = useState<ConsultationRequest | null>(null)
    return (
        <div className="space-y-6">
            <PageHeader title="Consultation Requests" description="Review and follow up on incoming consultation inquiries." />
            <DataTable
                columns={[
                    { key: 'fullName', header: 'Full name', render: (row) => row.fullName },
                    { key: 'workEmail', header: 'Work email', render: (row) => row.workEmail },
                    { key: 'company', header: 'Company / project', render: (row) => row.company },
                    { key: 'primaryService', header: 'Primary service', render: (row) => row.primaryService },
                    { key: 'details', header: 'Details', render: (row) => <span className="line-clamp-2">{row.details}</span> },
                    {
                        key: 'action',
                        header: 'Actions',
                        className: 'whitespace-nowrap',
                        render: (row) => (
                            <div className="flex items-center gap-1">
                                <Button type="button" variant="outline" size="sm" onClick={() => setSelected(row)}><Eye /> View</Button>
                                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Email ${row.fullName}`} asChild>
                                    <a href={`mailto:${row.workEmail}`}><ExternalLink /></a>
                                </Button>
                                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Copy ${row.workEmail}`} onClick={() => void navigator.clipboard?.writeText(row.workEmail)}><Copy /></Button>
                            </div>
                        ),
                    },
                ]}
                data={rows}
                loading={loading}
                noun="requests"
            />
            {error && <button type="button" onClick={onRetry} className="text-sm text-destructive underline">Could not load requests. Retry</button>}
            <Dialog open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{selected?.fullName ?? 'Consultation request'}</DialogTitle>
                        <DialogDescription>{selected?.workEmail}</DialogDescription>
                    </DialogHeader>
                    {selected && <dl className="grid gap-4 text-sm sm:grid-cols-2">
                        <div><dt className="text-muted-foreground">Company / project</dt><dd className="font-medium">{selected.company}</dd></div>
                        <div><dt className="text-muted-foreground">Primary service</dt><dd className="font-medium">{selected.primaryService}</dd></div>
                        <div className="sm:col-span-2"><dt className="text-muted-foreground">Details</dt><dd className="mt-1 whitespace-pre-wrap">{selected.details}</dd></div>
                        <div><dt className="text-muted-foreground">Timeline</dt><dd>{selected.timeline || 'Not provided'}</dd></div>
                        <div><dt className="text-muted-foreground">Milestones</dt><dd className="whitespace-pre-wrap">{selected.milestones || 'Not provided'}</dd></div>
                    </dl>}
                </DialogContent>
            </Dialog>
        </div>
    )
}
