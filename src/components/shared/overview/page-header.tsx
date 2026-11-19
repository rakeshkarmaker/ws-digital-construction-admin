import { cn } from '@/lib/utils'

export interface PageHeaderProps {
    title: string
    description?: string
    badge?: React.ReactNode
    actions?: React.ReactNode
    className?: string
}

export function PageHeader({ title, description, badge, actions, className }: PageHeaderProps) {
    return (
        <div className={cn('flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between', className)}>
            <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">{title}</h2>
                    {badge}
                </div>
                {description && <p className="text-xs sm:text-sm text-muted-foreground">{description}</p>}
            </div>
            {actions && <div className="flex items-center gap-2.5 shrink-0">{actions}</div>}
        </div>
    )
}
