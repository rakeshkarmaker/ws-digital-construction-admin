import { Link } from '@tanstack/react-router'
import { Activity, ChartNoAxesCombined, Eye, ReceiptText, UsersRound } from 'lucide-react'
import { Cell, CartesianGrid, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { StatCardsGrid } from '@/components/shared/cards'
import { StaggerContainer, StaggerItem } from '@/components/shared/overview'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton, SkeletonBox } from '@/components/ui/skeleton'
import type { DashboardOverview } from '@/types/dashboard'
import type { OrderStatus } from '@/types/order'

export interface DashboardUIProps {
    overview?: DashboardOverview
    isLoading?: boolean
}

const currency = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
})

const number = new Intl.NumberFormat('en-US')

const statusColors = [
    { fill: 'var(--success)', dot: 'bg-success' },
    { fill: 'var(--warning)', dot: 'bg-warning' },
    { fill: 'var(--chart-5)', dot: 'bg-chart-5' },
    { fill: 'var(--info)', dot: 'bg-info' },
    { fill: 'var(--destructive)', dot: 'bg-destructive' },
]

function OrderStatusBadge({ status }: { status: OrderStatus }) {
    return (
        <Badge
            variant="outline"
            className={
                status === 'Delivered'
                    ? 'border-success/20 bg-success/10 text-success'
                    : status === 'Pending'
                      ? 'border-warning/20 bg-warning/10 text-warning'
                      : 'border-destructive/20 bg-destructive/10 text-destructive'
            }
        >
            {status}
        </Badge>
    )
}

const fallbackOverview: DashboardOverview = {
    summary: { totalUsers: 12543, totalSales: 50000, totalRevenue: 50000, totalOrders: 10000 },
    recentOrders: [
        { id: 1, userName: 'John Doe', email: 'john@example.com', orderDate: '2025-01-01', price: 120, paymentStatus: 'Paid', status: 'Delivered' },
        { id: 2, userName: 'Jane Smith', email: 'jane@example.com', orderDate: '2025-01-02', price: 85, paymentStatus: 'Paid', status: 'Pending' },
        { id: 3, userName: 'Robert Brown', email: 'robert@example.com', orderDate: '2025-01-03', price: 210, paymentStatus: 'Paid', status: 'Delivered' },
    ],
    orderStatuses: [
        { status: 'Delivered', value: 34 },
        { status: 'Pending', value: 18 },
        { status: 'Processing', value: 24 },
    ],
    sales: [
        { month: 'Jan', value: 3000 },
        { month: 'Feb', value: 8000 },
        { month: 'Mar', value: 13000 },
        { month: 'Apr', value: 17000 },
        { month: 'May', value: 21000 },
    ],
}

export function DashboardUI({ overview, isLoading = false }: DashboardUIProps) {
    const data = overview ?? fallbackOverview
    const { summary, recentOrders, orderStatuses, sales } = data
    const isBusy = isLoading || !overview

    return (
        <StaggerContainer className="flex w-full max-w-full flex-col gap-6 overflow-hidden pb-10">
            <StatCardsGrid
                loading={isBusy}
                cards={[
                    {
                        label: 'Total Users',
                        value: number.format(summary.totalUsers),
                        icon: UsersRound,
                        color: 'rose',
                        variant: 'stacked',
                    },
                    {
                        label: 'Total Sales',
                        value: currency.format(summary.totalSales),
                        icon: Activity,
                        color: 'rose',
                        variant: 'stacked',
                    },
                    {
                        label: 'Total Revenue',
                        value: currency.format(summary.totalRevenue),
                        icon: ChartNoAxesCombined,
                        color: 'rose',
                        variant: 'stacked',
                    },
                    {
                        label: 'Total Orders',
                        value: number.format(summary.totalOrders),
                        icon: ReceiptText,
                        color: 'rose',
                        variant: 'stacked',
                    },
                ]}
            />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                <StaggerItem>
                    <Card className="h-full overflow-hidden border-border/40 bg-card shadow-lg">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-5 py-4">
                            <CardTitle className="text-xl font-bold">Recent Orders</CardTitle>
                            <Link to="/orders" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                                See all
                            </Link>
                        </CardHeader>
                        <CardContent className="p-4">
                            <Skeleton loading={isBusy}>
                                <div className="overflow-x-auto rounded-xl border border-border">
                                    <Table>
                                        <TableHeader className="bg-destructive/10">
                                            <TableRow>
                                                <TableHead>Order ID</TableHead>
                                                <TableHead>User</TableHead>
                                                <TableHead>Amount</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead>Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {recentOrders.map((order) => (
                                                <TableRow key={order.id}>
                                                    <TableCell className="font-medium text-muted-foreground">#{order.id}</TableCell>
                                                    <TableCell className="text-muted-foreground">{order.userName}</TableCell>
                                                    <TableCell className="text-muted-foreground">{currency.format(order.price)}</TableCell>
                                                    <TableCell>
                                                        <OrderStatusBadge status={order.status} />
                                                    </TableCell>
                                                    <TableCell>
                                                        <Link
                                                            to="/orders"
                                                            className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
                                                            aria-label={`View order ${order.id}`}
                                                        >
                                                            <Eye className="size-4" />
                                                        </Link>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>
                            </Skeleton>
                        </CardContent>
                    </Card>
                </StaggerItem>

                <StaggerItem>
                    <Card className="h-full overflow-hidden border-border/40 bg-card shadow-lg">
                        <CardHeader className="border-b border-border/60 px-5 py-4">
                            <CardTitle className="text-xl font-bold">Order Status</CardTitle>
                        </CardHeader>
                        <CardContent className="grid min-h-80 grid-cols-1 items-center gap-4 p-5 sm:grid-cols-[minmax(0,1fr)_auto]">
                            {isBusy ? (
                                <div className="h-64 flex items-center justify-center">
                                    <SkeletonBox className="size-48 rounded-full" />
                                </div>
                            ) : (
                                <div className="h-64 min-w-0">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={orderStatuses}
                                                dataKey="value"
                                                nameKey="status"
                                                innerRadius="55%"
                                                outerRadius="82%"
                                                paddingAngle={1}
                                            >
                                                {orderStatuses.map((entry, index) => (
                                                    <Cell key={entry.status} fill={statusColors[index].fill} />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                            <Skeleton loading={isBusy}>
                                <ul className="grid gap-4 pr-4">
                                    {orderStatuses.map((entry, index) => (
                                        <li key={entry.status} className="flex items-center gap-3 text-sm font-medium text-foreground">
                                            <span className={`size-3 rounded-full ${statusColors[index].dot}`} aria-hidden="true" />
                                            {entry.status}
                                        </li>
                                    ))}
                                </ul>
                            </Skeleton>
                        </CardContent>
                    </Card>
                </StaggerItem>
            </div>

            <StaggerItem>
                <Card className="overflow-hidden border-border/40 bg-card shadow-lg">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border/60 px-5 py-4">
                        <CardTitle className="text-xl font-bold">Sales Analytics</CardTitle>
                        <Select defaultValue="7days">
                            <SelectTrigger size="sm" className="w-30">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="7days">Last 7 days</SelectItem>
                                <SelectItem value="30days">Last 30 days</SelectItem>
                                <SelectItem value="90days">Last 90 days</SelectItem>
                            </SelectContent>
                        </Select>
                    </CardHeader>
                    <CardContent className="p-5">
                        <div className="h-80 w-full">
                            {isBusy ? (
                                <div className="h-full w-full flex flex-col justify-end gap-3 p-4">
                                    <div className="flex items-end justify-between h-56 gap-4">
                                        <SkeletonBox className="w-full h-1/4 rounded-md" />
                                        <SkeletonBox className="w-full h-2/4 rounded-md" />
                                        <SkeletonBox className="w-full h-3/5 rounded-md" />
                                        <SkeletonBox className="w-full h-4/5 rounded-md" />
                                        <SkeletonBox className="w-full h-full rounded-md" />
                                    </div>
                                    <div className="flex justify-between">
                                        <SkeletonBox className="h-4 w-8 rounded" />
                                        <SkeletonBox className="h-4 w-8 rounded" />
                                        <SkeletonBox className="h-4 w-8 rounded" />
                                        <SkeletonBox className="h-4 w-8 rounded" />
                                        <SkeletonBox className="h-4 w-8 rounded" />
                                    </div>
                                </div>
                            ) : (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={sales} margin={{ top: 16, right: 16, left: 4, bottom: 0 }}>
                                        <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--muted-foreground)' }} />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: 'var(--muted-foreground)' }}
                                            tickFormatter={(value) => `$${Number(value) / 1000}k`}
                                        />
                                        <Tooltip formatter={(value) => currency.format(Number(value ?? 0))} />
                                        <Line
                                            type="monotone"
                                            dataKey="value"
                                            stroke="var(--destructive)"
                                            strokeWidth={2.5}
                                            dot={{ r: 4, fill: 'var(--card)', stroke: 'var(--destructive)', strokeWidth: 2 }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </StaggerItem>
        </StaggerContainer>
    )
}
