import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Mail, MapPin, Phone } from 'lucide-react'
import type { SupportInformation } from '@/types/support'

export function HelpSupportUI({ information }: { information: SupportInformation }) {
    return (
        <div className="flex w-full flex-col gap-6">

            <section aria-label="Support details" className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                <Card className="h-full rounded-xl border-border/80 shadow-sm">
                    <CardHeader className="border-b border-border/70 px-5 py-4">
                        <CardTitle className="text-base font-semibold">Support Information</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col gap-5 p-5 sm:gap-6">
                        <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 sm:grid-cols-[minmax(130px,0.7fr)_minmax(0,1fr)] sm:items-center">
                            <Mail aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground sm:hidden" />
                            <span className="col-start-2 text-sm text-muted-foreground sm:col-start-1">Email Address</span>
                            <a
                                className="col-start-2 break-all text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                                href={`mailto:${information.email}`}
                            >
                                {information.email}
                            </a>
                        </div>
                        <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 sm:grid-cols-[minmax(130px,0.7fr)_minmax(0,1fr)] sm:items-center">
                            <Phone aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground sm:hidden" />
                            <span className="col-start-2 text-sm text-muted-foreground sm:col-start-1">Phone Number</span>
                            <a
                                className="col-start-2 text-sm font-medium text-foreground underline-offset-4 hover:text-primary hover:underline"
                                href={`tel:${information.phone.replace(/[^+\d]/g, '')}`}
                            >
                                {information.phone}
                            </a>
                        </div>
                        <div className="grid grid-cols-[auto_1fr] items-start gap-x-3 gap-y-1 sm:grid-cols-[minmax(130px,0.7fr)_minmax(0,1fr)] sm:items-start">
                            <MapPin aria-hidden="true" className="mt-0.5 size-4 text-muted-foreground sm:hidden" />
                            <span className="col-start-2 text-sm text-muted-foreground sm:col-start-1">Business Address</span>
                            <address className="col-start-2 text-sm font-medium not-italic leading-relaxed text-foreground sm:text-right">
                                {information.address}
                            </address>
                        </div>
                    </CardContent>
                </Card>

                <Card className="h-full rounded-xl border-border/80 shadow-sm">
                    <CardHeader className="border-b border-border/70 px-5 py-4">
                        <CardTitle className="text-base font-semibold">Response Times</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ul className="flex flex-col gap-5 py-1">
                            {information.responseTimes.map((responseTime) => (
                                <li key={responseTime} className="text-sm leading-relaxed text-muted-foreground">
                                    {responseTime}
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>
            </section>
        </div>
    )
}
