import type { Company, CompanyInput } from '@/types/company'
import type { ComponentProps } from 'react'
import {
    ManagementDialogs,
    ManagementPage,
    RecordActions,
    RecordField,
    RecordStatusSelect,
    RecordSubmit,
    StatusLabel,
} from './management-ui'
import type { ManagementActions } from './management-ui'

export function CompaniesUI({
    actions,
    canCreate,
    canEdit,
    canDelete,
    ...page
}: Omit<ComponentProps<typeof ManagementPage<Company>>, 'title' | 'description' | 'noun' | 'columns' | 'onAdd'> & {
    actions: ManagementActions<Company, CompanyInput & { id: string }>
    canCreate: boolean
    canEdit: boolean
    canDelete: boolean
}) {
    return (
        <>
            <ManagementPage
                {...page}
                title="Companies Management"
                description="Commercial Building"
                noun="Company"
                onAdd={canCreate ? () => actions.setPanel({ kind: 'add' }) : undefined}
                columns={[
                    { key: 'name', header: 'Company', render: (row) => row.name, enableSorting: false },
                    { key: 'contact', header: 'Contact', render: (row) => row.contact, enableSorting: false },
                    { key: 'email', header: 'Email', render: (row) => row.email, enableSorting: false },
                    { key: 'location', header: 'Location', render: (row) => row.location, enableSorting: false },
                    { key: 'projects', header: 'Projects', render: (row) => row.projects, enableSorting: false },
                    { key: 'status', header: 'Status', render: (row) => <StatusLabel status={row.status} />, enableSorting: false },
                    {
                        key: 'action',
                        header: 'Action',
                        render: (record) => <RecordActions record={record} actions={actions} canEdit={canEdit} canDelete={canDelete} />,
                    },
                ]}
            />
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
