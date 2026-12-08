import { Outlet, createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/__auth')({
    component: RouteComponent,
})

function RouteComponent() {
    return (
        <main className="min-h-screen w-full flex bg-background text-foreground">
            <div className="hidden lg:flex w-1/2 relative bg-foreground items-center justify-center overflow-hidden">
                <img src="/auth-bg.png" alt="Auth background" className="absolute inset-0 w-full h-full object-cover opacity-90" />
            </div>
            <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-8 lg:p-12">
                <div className="w-full max-w-105 flex flex-col items-center">
                    <img
                        src="/company/ws-digital-construction.png"
                        alt="WS Digital Construction"
                        className="mb-10 h-24 w-full max-w-56 object-contain"
                    />
                    <Outlet />
                </div>
            </div>
        </main>
    )
}
