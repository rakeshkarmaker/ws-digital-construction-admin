import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__auth')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <main className="grid min-h-svh w-full bg-background text-foreground lg:grid-cols-[minmax(0,1.1fr)_minmax(26rem,0.9fr)]">
            <aside className="relative hidden min-h-svh overflow-hidden bg-muted lg:block">
                <img
                    src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1800&q=90"
                    alt="Modern commercial building under a clear sky"
                    className="absolute inset-0 size-full object-cover"
                />
                <div className="absolute inset-0 bg-overlay/30" />
                <div className="absolute inset-x-10 bottom-10 rounded-2xl border border-border/70 bg-background/95 p-8 shadow-xl backdrop-blur-sm xl:inset-x-14 xl:bottom-14 xl:p-10">
                    <p className="text-sm font-semibold text-primary">WS Digital Construction</p>
                    <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight text-foreground xl:text-4xl">
                        Every project detail, in one clear view.
                    </h2>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground xl:text-base">
                        Keep 3D scans, progress photos, and project documentation connected from site capture through handover.
                    </p>
                </div>
            </aside>

            <section className="flex min-h-svh items-center justify-center px-5 py-10 sm:px-8 lg:px-12">
                <div className="w-full max-w-md">
                    <div className="mb-10 flex items-center gap-3">
                        <img
                            src="/company/ws-digital-construction.png"
                            alt="WS Digital Construction"
                            className="h-12 w-auto max-w-44 object-contain"
                        />
                    </div>
                    <Outlet />
                    <p className="mt-10 text-center text-xs text-muted-foreground">Secure access to your project workspace</p>
                </div>
            </section>
        </main>
    )
}
