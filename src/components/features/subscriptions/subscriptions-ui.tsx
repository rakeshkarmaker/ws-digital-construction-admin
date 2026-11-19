import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { PageHeader } from '@/components/shared/overview'
import { CheckCircle2, Pencil, Plus, Sparkles } from 'lucide-react'
import type { SubscriptionPlan } from '@/types/subscriptions'
import { toast } from 'sonner'

export interface SubscriptionsUIProps {
    plans: SubscriptionPlan[]
}

export function SubscriptionsUI({ plans }: SubscriptionsUIProps) {
    const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null)
    const [isCreateOpen, setIsCreateOpen] = useState(false)
    const [newTitle, setNewTitle] = useState('')
    const [newPrice, setNewPrice] = useState('')

    const handleCreatePlan = (e: React.FormEvent) => {
        e.preventDefault()
        if (!newTitle.trim() || !newPrice.trim()) {
            toast.error('Please enter plan title and price')
            return
        }
        toast.success(`Plan "${newTitle}" created successfully (mock)`)
        setIsCreateOpen(false)
        setNewTitle('')
        setNewPrice('')
    }

    return (
        <div className="flex w-full max-w-full flex-col gap-6 overflow-hidden">
            <PageHeader
                title="Subscription Management"
                description="Manage customer membership tiers, recurring billing, and access entitlements."
                badge={
                    <Badge variant="secondary" className="font-mono text-xs font-semibold px-2.5 py-0.5">
                        {plans.length} Tiers Active
                    </Badge>
                }
                actions={
                    <Button onClick={() => setIsCreateOpen(true)} className="gap-2 cursor-pointer shadow-sm hover:shadow">
                        <Plus className="size-4" />
                        New Tier Plan
                    </Button>
                }
            />

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {plans.map((plan, index) => {
                    const isPopular = index === 1
                    return (
                        <Card
                            key={plan.id}
                            className={`flex flex-col relative rounded-2xl border transition-all duration-200 hover:-translate-y-1 hover:shadow-xl ${
                                isPopular
                                    ? 'border-primary ring-2 ring-primary/25 shadow-lg bg-card'
                                    : 'border-border/80 bg-card hover:border-border shadow-sm'
                            }`}
                        >
                            {isPopular && (
                                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground shadow-md">
                                        <Sparkles className="size-3" /> Most Popular
                                    </span>
                                </div>
                            )}

                            <CardHeader className={isPopular ? 'pt-7' : undefined}>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="text-xl font-bold text-foreground tracking-tight">{plan.name}</CardTitle>
                                    {plan.isActive ? (
                                        <Badge
                                            variant="outline"
                                            className="border-success/20 bg-success/10 text-success text-xs font-semibold"
                                        >
                                            Active
                                        </Badge>
                                    ) : (
                                        <Badge variant="secondary" className="text-xs">
                                            Archived
                                        </Badge>
                                    )}
                                </div>
                                <div className="mt-3 flex items-baseline gap-1">
                                    <span className="text-4xl font-extrabold font-mono tracking-tight text-foreground tabular-nums">
                                        {plan.price}
                                    </span>
                                    <span className="text-xs text-muted-foreground font-medium">/ month</span>
                                </div>
                                <CardDescription className="text-xs leading-relaxed mt-1 text-muted-foreground">
                                    {plan.description}
                                </CardDescription>
                            </CardHeader>

                            <CardContent className="mt-2 flex-1">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-3">
                                    Included Features
                                </div>
                                <ul className="space-y-3">
                                    {plan.features.map((feature: string) => (
                                        <li key={feature} className="flex items-start gap-2.5 text-xs text-foreground">
                                            <div className="flex size-4 shrink-0 items-center justify-center rounded-full bg-success/10 text-success mt-0.5">
                                                <CheckCircle2 className="size-3" />
                                            </div>
                                            <span className="font-medium leading-tight">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>

                            <CardFooter className="flex items-center justify-between border-t border-border/60 pt-4 bg-muted/10 rounded-b-2xl">
                                <span className="text-xs font-medium text-muted-foreground">Plan Status</span>
                                {plan.actionType === 'switch' ? (
                                    <Switch
                                        defaultChecked={plan.isActive}
                                        aria-label={`Toggle ${plan.name}`}
                                        onCheckedChange={(checked) =>
                                            toast.success(`${plan.name} status updated to ${checked ? 'Active' : 'Inactive'}`)
                                        }
                                    />
                                ) : (
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-8 gap-1.5 text-xs font-medium hover:bg-primary/10 hover:text-primary cursor-pointer border-border"
                                        onClick={() => setEditingPlan(plan)}
                                    >
                                        <Pencil className="size-3.5" />
                                        Edit Details
                                    </Button>
                                )}
                            </CardFooter>
                        </Card>
                    )
                })}
            </div>

            {/* Edit Plan Dialog */}
            <PlanDialog plan={editingPlan} open={editingPlan !== null} onOpenChange={(open) => !open && setEditingPlan(null)} />

            {/* Create New Plan Dialog */}
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Create Subscription Tier</DialogTitle>
                        <DialogDescription>Define a new membership or service subscription plan.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreatePlan} className="space-y-4">
                        <div className="space-y-1.5">
                            <Label htmlFor="create-title">Plan Name</Label>
                            <Input
                                id="create-title"
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="e.g. VIP Enterprise Tier"
                                required
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label htmlFor="create-price">Monthly Price (USD)</Label>
                            <Input
                                id="create-price"
                                value={newPrice}
                                onChange={(e) => setNewPrice(e.target.value)}
                                placeholder="e.g. $49.00"
                                required
                            />
                        </div>
                        <DialogFooter className="pt-2">
                            <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit">Create Plan</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

function PlanDialog({ plan, open, onOpenChange }: { plan: SubscriptionPlan | null; open: boolean; onOpenChange: (open: boolean) => void }) {
    if (!plan) return null
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Plan: {plan.name}</DialogTitle>
                    <DialogDescription>Modify plan pricing, features, and active availability.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                        <Label htmlFor="plan-title">Plan Title</Label>
                        <Input id="plan-title" defaultValue={plan.name} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="plan-price">Monthly Price</Label>
                        <Input id="plan-price" defaultValue={plan.price} />
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="plan-feature">Add Feature</Label>
                        <div className="flex gap-2">
                            <Input id="plan-feature" placeholder="Enter a new capability or benefit" />
                            <Button
                                variant="outline"
                                aria-label="Add feature"
                                type="button"
                                onClick={() => toast.info('Feature added to preview list')}
                            >
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="flex items-center justify-between rounded-xl border border-border bg-muted/30 px-4 py-3">
                        <div className="flex flex-col gap-0.5">
                            <span className="text-xs font-semibold text-foreground">Available to customers</span>
                            <span className="text-[11px] text-muted-foreground">Public storefront display</span>
                        </div>
                        <Switch defaultChecked={plan.isActive} />
                    </div>
                </div>
                <DialogFooter className="pt-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cancel
                    </Button>
                    <Button
                        onClick={() => {
                            toast.success(`Plan ${plan.name} updated successfully`)
                            onOpenChange(false)
                        }}
                    >
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
