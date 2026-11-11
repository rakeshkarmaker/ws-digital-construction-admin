export type OrderPaymentStatus = 'Paid' | 'Unpaid'

export type OrderStatus = 'Delivered' | 'Pending' | 'Canceled'

export type Order = {
    id: number
    userName: string
    email: string
    orderDate: string
    price: number
    paymentStatus: OrderPaymentStatus
    status: OrderStatus
}
