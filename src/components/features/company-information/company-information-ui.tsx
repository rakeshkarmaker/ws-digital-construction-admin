import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { CompanyProfile } from '@/types/company-information'

export function CompanyInformationUI({ profile, isLoading = false }: { profile?: CompanyProfile; isLoading?: boolean }) {
    const pageData = profile ?? {
        name: '',
        tagline: '',
        overview: '',
        logoSrc: '/company/ws-digital-construction.png',
        contact: { email: '', phone: '', address: '' },
        services: ['', '', '', ''],
    }

    return (
        <Skeleton loading={isLoading || !profile} className="w-full">
            <div className="flex w-full flex-col gap-6">
                <Card className="rounded-xl border-border/80 bg-transparent p-4 shadow-none sm:p-5">
                    <CardContent className="flex flex-col gap-5 px-0">
                        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                            <img
                                src={pageData.logoSrc}
                                alt={`${pageData.name} logo`}
                                width={158}
                                height={68}
                                className="h-[68px] w-[158px] rounded-lg object-cover"
                            />
                            <div className="flex min-w-0 flex-col gap-1">
                                <h2 className="text-xl font-medium leading-relaxed text-foreground sm:text-2xl">{pageData.name}</h2>
                                <p className="text-sm leading-relaxed text-muted-foreground">{pageData.tagline}</p>
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{pageData.overview}</p>

                        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                            <Card className="rounded-lg border-border/80 bg-card shadow-none">
                                <CardHeader className="border-b border-border/70 px-4 py-3">
                                    <CardTitle className="text-base font-semibold sm:text-lg">Contact Information</CardTitle>
                                </CardHeader>
                                <CardContent className="flex flex-col gap-4 p-4 sm:gap-5">
                                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(125px,0.7fr)_minmax(0,1fr)] sm:items-center sm:gap-4">
                                        <span className="text-sm text-muted-foreground">Email Address</span>
                                        <a
                                            className="break-all text-sm text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-right"
                                            href={`mailto:${pageData.contact.email}`}
                                        >
                                            {pageData.contact.email}
                                        </a>
                                    </div>
                                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(125px,0.7fr)_minmax(0,1fr)] sm:items-center sm:gap-4">
                                        <span className="text-sm text-muted-foreground">Phone Number</span>
                                        <a
                                            className="text-sm text-foreground underline-offset-4 hover:text-primary hover:underline sm:text-right"
                                            href={`tel:${pageData.contact.phone.replace(/[^+\d]/g, '')}`}
                                        >
                                            {pageData.contact.phone}
                                        </a>
                                    </div>
                                    <div className="grid grid-cols-1 gap-1 sm:grid-cols-[minmax(125px,0.7fr)_minmax(0,1fr)] sm:items-start sm:gap-4">
                                        <span className="text-sm text-muted-foreground">Business Address</span>
                                        <address className="text-sm not-italic leading-relaxed text-foreground sm:text-right">
                                            {pageData.contact.address}
                                        </address>
                                    </div>
                                </CardContent>
                            </Card>

                            <Card className="rounded-lg border-border/80 bg-card shadow-none">
                                <CardHeader className="border-b border-border/70 px-4 py-3">
                                    <CardTitle className="text-base font-semibold sm:text-lg">Core Services</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="grid grid-cols-1 gap-3 py-1 sm:grid-cols-2">
                                        {pageData.services.map((service, index) => (
                                            <li
                                                key={`${service}-${index}`}
                                                className="rounded-md border border-border px-3 py-2.5 text-sm leading-relaxed text-muted-foreground"
                                            >
                                                {service}
                                            </li>
                                        ))}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </Skeleton>
    )
}
