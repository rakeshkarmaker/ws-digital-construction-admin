import { Award, HeartPulse, Plane, Rocket, UsersRound } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import type { JourneyMilestone } from '@/types/company-information'

export interface JourneyTimelineProps {
    milestones: JourneyMilestone[]
}

export function JourneyTimeline({ milestones }: JourneyTimelineProps) {
    return (
        <section className="w-full bg-muted/30 py-16 md:py-24">
            <div className="mx-auto w-full max-w-5xl px-4 md:px-6">

                <StaggerContainer className="relative flex flex-col gap-8 md:gap-12">
                    <div aria-hidden="true" className="absolute bottom-0 left-4 top-0 w-px bg-border md:left-1/2 md:-translate-x-1/2" />
                    {milestones.map((milestone) => (
                        <StaggerItem key={milestone.id}>
                            <div className="relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 md:grid-cols-[minmax(0,1fr)_3rem_minmax(0,1fr)] md:gap-x-6">
                                <div className="relative z-10 col-start-1 row-start-1 flex justify-center md:col-start-2">
                                    <span className="mt-5 size-4 rounded-full bg-primary ring-4 ring-background" />
                                    <Badge variant="secondary" className={`absolute top-4 hidden -translate-y-1/2 whitespace-nowrap md:flex ${milestone.side === 'right' ? 'right-full mr-2' : 'left-full ml-2'}`}>
                                        {milestone.date}
                                    </Badge>
                                </div>
                                <div className="col-start-2 row-start-1 md:hidden">
                                    <Badge variant="secondary" className="mb-2">{milestone.date}</Badge>
                                </div>
                                <Card className={`col-start-2 row-start-2 overflow-hidden rounded-2xl border-border/60 shadow-sm transition-shadow hover:shadow-md md:row-start-1 ${milestone.side === 'right' ? 'md:col-start-3' : 'md:col-start-1 md:row-start-1'}`}>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-xl">{milestone.title}</CardTitle>
                                        <CardDescription className="pt-1 text-sm leading-relaxed">{milestone.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent><MilestoneVisual milestone={milestone} /></CardContent>
                                </Card>
                            </div>
                        </StaggerItem>
                    ))}
                </StaggerContainer>
            </div>
        </section>
    )
}

function MilestoneVisual({ milestone }: { milestone: JourneyMilestone }) {
    if (milestone.visual === 'team-gallery') {
        return <div className="grid grid-cols-5 gap-2">{milestone.media?.map((image) => <img key={image.alt} src={image.src} alt={image.alt} className="aspect-square size-full rounded-lg object-cover" />)}</div>
    }

    if (milestone.visual === 'project-wins') {
        return <div className="flex flex-col gap-3">{milestone.callouts?.map((callout) => {
            const Icon = callout.icon === 'travel' ? Plane : HeartPulse
            return <div key={callout.title} className="flex items-center gap-3 rounded-xl border border-border/60 bg-muted/40 p-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="size-5" /></span><div><p className="text-sm font-semibold text-foreground">{callout.title}</p><p className="text-xs text-muted-foreground">{callout.description}</p></div></div>
        })}</div>
    }

    if (milestone.visual === 'recognition') {
        return <div className="flex flex-wrap gap-3">{['Industry feature', 'First award'].map((label) => <div key={label} className="flex min-h-20 min-w-28 items-center gap-2 rounded-xl border border-border/60 bg-muted/40 px-4"><span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Award className="size-5" /></span><span className="text-sm font-medium text-foreground">{label}</span></div>)}</div>
    }

    if (milestone.visual === 'products') {
        return <div className="flex flex-wrap gap-3">{milestone.products?.map((product, index) => <div key={product} className="flex size-20 flex-col items-center justify-center gap-1 rounded-xl border border-border/60 bg-muted/40 p-2"><span className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">{index === 0 ? <Rocket className="size-4" /> : 'S'}</span><span className="text-center text-[10px] font-medium text-muted-foreground">{product}</span></div>)}</div>
    }

    return <div className="flex items-center gap-0">{milestone.team?.map((member) => <Avatar key={member.name} className="-ml-3 size-10 border-2 border-background first:ml-0"><AvatarImage src={member.image} alt={member.name} /><AvatarFallback>{member.name.slice(0, 1)}</AvatarFallback></Avatar>)}<span className="ml-3 flex items-center gap-1 text-xs text-muted-foreground"><UsersRound className="size-3.5" />50+ teammates</span></div>
}
