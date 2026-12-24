import { Plus } from 'lucide-react'
import { DataTable } from '@/components/shared/datatables'
import { FilterBuilder, SearchInput } from '@/components/shared/searching'
import type { FilterBuilderProps } from '@/components/shared/searching'
import type { Company, CompanyInput } from '@/types/company'
import { Button } from '@/components/ui/button'
import { ManagementDialogs, RecordActions, RecordField, RecordStatusSelect, RecordSubmit, StatusLabel } from './management-ui'
import type { ManagementActions } from './management-ui'

export function CompaniesUI({
    actions,
    canCreate,
    canEdit,
    canDelete,
    rows,
    search,
    loading,
    error,
    onRetry,
    filter,
}: {
    rows: Company[]
    search: string
    filter: FilterBuilderProps
    loading: boolean
    error: boolean
    onRetry: () => void
    actions: ManagementActions<Company, CompanyInput & { id: string }>
    canCreate: boolean
    canEdit: boolean
    canDelete: boolean
}) {
    return (
        <>
            <section className="flex min-w-0 flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                        <SearchInput
                            value={search}
                            aria-label="Search companies"
                            placeholder="Search companies"
                            className="h-11 max-w-sm flex-[1_1_12rem]"
                        />
                        <FilterBuilder {...filter} disabled={loading || error} />
                    </div>
                    {canCreate && (
                        <Button
                            className="h-11 rounded-xl px-4"
                            onClick={() => {
                                actions.setPanel({ kind: 'add' })
                            }}
                        >
                            <Plus aria-hidden="true" /> Add Company
                        </Button>
                    )}
                </div>
                {error ? (
                    <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 text-sm">
                        <span>Unable to load companies.</span>
                        <Button variant="outline" onClick={onRetry}>
                            Retry
                        </Button>
                    </div>
                ) : (
                    <DataTable
                        data={rows}
                        noun="companies"
                        loading={loading}
                        columns={[
                            { key: 'name', header: 'Company', render: (row) => row.name },
                            { key: 'contact', header: 'Contact', render: (row) => row.contact },
                            { key: 'email', header: 'Email', render: (row) => row.email },
                            { key: 'location', header: 'Location', render: (row) => row.location },
                            { key: 'projects', header: 'Projects', render: (row) => row.projects },
                            { key: 'status', header: 'Status', render: (row) => <StatusLabel status={row.status} /> },
                            {
                                key: 'action',
                                header: 'Actions',
                                className: 'whitespace-nowrap',
                                render: (record) => (
                                    <RecordActions record={record} actions={actions} canEdit={canEdit} canDelete={canDelete} />
                                ),
                            },
                        ]}
                    />
                )}
            </section>
            <ManagementDialogs
                noun="Company"
                actions={actions}
                details={(row) => [
                    ['Contact', row.contact],
                    ['Email', row.email],
                    ['Location', row.location],
                    ['Projects', row.projects],
                    ['Status', <StatusLabel status={row.status} />],
                ]}
                editor={(row) => (
                    <form
                        className="grid gap-4"
                        onSubmit={(event) => {
                            event.preventDefault()
                            const data = new FormData(event.currentTarget)
                            actions.onSave({
                                id: row?.id ?? '',
                                name: String(data.get('name')).trim(),
                                contact: String(data.get('contact')).trim(),
                                email: String(data.get('email')).trim(),
                                location: String(data.get('location')).trim(),
                                status: data.get('status') === 'Inactive' ? 'Inactive' : 'Active',
                            })
                        }}
                    >
                        <RecordField name="name" label="Company name" defaultValue={row?.name} maxLength={255} pattern=".*\S.*" />
                        <RecordField name="contact" label="Contact" defaultValue={row?.contact} maxLength={255} pattern=".*\S.*" />
                        <RecordField name="email" label="Email" type="email" defaultValue={row?.email} maxLength={255} />
                        <RecordField name="location" label="Location" defaultValue={row?.location} maxLength={255} pattern=".*\S.*" />
                        <RecordStatusSelect value={row?.status} />
                        <RecordSubmit busy={actions.busy} />
                    </form>
                )}
            />
        </>
    )
}
