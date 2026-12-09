import { DataTable } from '@/components/shared/datatables/data-table'
import { PageHeader } from '@/components/shared/overview/page-header'
import type { ConsultationRequest } from '@/types/consultation'

type Props = {
    rows: ConsultationRequest[]
    loading: boolean
    error: boolean
    onRetry: () => void
}

export function ConsultationsUI({ rows, loading, error, onRetry }: Props) {
    return (
        <div className="space-y-6">
            <PageHeader title="Consultation Requests" description="Review and follow up on incoming consultation inquiries." />
            <DataTable
                columns={[
                    { key: 'fullName', header: 'Full name', render: (row) => row.fullName },
                    { key: 'workEmail', header: 'Work email', render: (row) => row.workEmail },
                    { key: 'company', header: 'Company / project', render: (row) => row.company },
                    { key: 'primaryService', header: 'Primary service', render: (row) => row.primaryService },
                    { key: 'details', header: 'Details', render: (row) => row.details },
                    { key: 'timeline', header: 'Timeline', render: (row) => row.timeline || '—' },
                    { key: 'milestones', header: 'Milestones', render: (row) => row.milestones || '—' },
                ]}
                data={rows}
                loading={loading}
                noun="requests"
            />
            {error && <button type="button" onClick={onRetry} className="text-sm text-destructive underline">Could not load requests. Retry</button>}
        </div>
    )
}
