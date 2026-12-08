import type { ReactNode } from 'react'

export interface AuthScreenProps {
    title: string
    description: ReactNode
    children: ReactNode
    footer?: ReactNode
}

export function AuthScreen({ title, description, children, footer }: AuthScreenProps) {
    return (
        <div className="flex w-full flex-col gap-7">
            <header className="space-y-2">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">{title}</h1>
                <div className="text-sm leading-6 text-muted-foreground">{description}</div>
            </header>
            {children}
            {footer && <footer className="border-t border-border/70 pt-5 text-sm text-muted-foreground">{footer}</footer>}
        </div>
    )
}
