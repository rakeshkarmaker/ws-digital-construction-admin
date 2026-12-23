import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

type Panel<T> = { kind: 'add' } | { kind: 'view' | 'edit' | 'delete'; record: T }

export function useManagementRecords<T extends { id: string }, Input extends { id: string } = T>(
    queryKey: readonly string[],
    noun: string,
    save: (record: Input) => Promise<unknown>,
    remove: (id: string) => Promise<unknown>,
) {
    const [panel, setPanel] = useState<Panel<T> | null>(null)
    const queryClient = useQueryClient()
    const mutation = useMutation({
        mutationFn: async (record: Input | string) => (typeof record === 'string' ? remove(record) : save(record)),
        onSuccess: (_result, record) => {
            setPanel(null)
            void queryClient.invalidateQueries({ queryKey })
            toast.success(typeof record === 'string' ? `${noun} deleted` : `${noun} saved`)
        },
        onError: (error) => toast.error(error.message),
    })

    return {
        panel,
        setPanel,
        busy: mutation.isPending,
        onSave: (record: Input) => mutation.mutate(record),
        onDelete: (id: string) => mutation.mutate(id),
    }
}
