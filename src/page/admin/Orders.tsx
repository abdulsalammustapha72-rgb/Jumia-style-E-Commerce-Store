import { Fragment, useEffect, useState } from 'react'
import axios from 'axios'
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

const STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

type OrderItem = {
    product: { _id: string, name: string, image: { url: string }[] } | null,
    quantity: number,
    price: number
}

type ShippingAddress = {
    fullName: string,
    phone: string,
    country: string,
    state: string,
    city: string,
    street: string
}

type AdminOrder = {
    _id: string,
    user: { name: string, email: string } | null,
    items: OrderItem[],
    totalAmount: number,
    status: string,
    paymentStatus: string,
    shippingAddress: ShippingAddress,
    createdAt: string
}

export const Orders = () => {
    const [orders, setOrders] = useState<AdminOrder[]>([])
    const [totalPage, setTotalPage] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(true)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [statusFilter, setStatusFilter] = useState<string>('')
    const [paymentFilter, setPaymentFilter] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [openID, setOpenID] = useState<string | null>(null)

    useEffect(() => {
        const fetchOrdersAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/order/admin/all', {
                    params: {
                        status: statusFilter || undefined,
                        paymentStatus: paymentFilter || undefined,
                        page,
                        limit: 10
                    }
                })
                setOrders(response.data.orders || [])
                setTotalPage(response.data.pagination.totalPage)
                setError('')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong.')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchOrdersAPI()
    }, [statusFilter, paymentFilter, page])

    const handleStatusChange = async (orderID: string, status: string): Promise<void> => {
        if (status === 'cancelled' && !window.confirm('Cancel this order? The stock will be put back.')) {
            return
        }
        setSuccess('')
        setError('')

        try {
            const response = await api.patch(`/api/order/admin/${orderID}/status`, { status })
            setOrders(prev => prev.map((order) => (order._id === orderID ? { ...order, status } : order)))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        }
    }

    const changeStatusFilter = (value: string): void => {
        setStatusFilter(value)
        setPage(1)
    }

    const changePaymentFilter = (value: string): void => {
        setPaymentFilter(value)
        setPage(1)
    }

    return (
        <main className="admin_orders">
            <h1>Orders</h1>
            <section className="admin_filter">
                <select value={statusFilter} onChange={(e) => changeStatusFilter(e.target.value)}>
                    <option value="">All statuses</option>
                    {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                    ))}
                </select>
                <select value={paymentFilter} onChange={(e) => changePaymentFilter(e.target.value)}>
                    <option value="">All payments</option>
                    <option value="pending">Unpaid</option>
                    <option value="paid">Paid</option>
                </select>
            </section>
            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}
            {loading && <p>Loading orders...</p>}
            {!loading && orders.length === 0 && <p>No orders found.</p>}

            {orders.length > 0 && (
                <main className="table_wrap">
                    <table className="admin_table">
                        <thead>
                            <tr>
                                <th>Order</th>
                                <th>Customer</th>
                                <th>Total</th>
                                <th>Payment</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.map((order) => {
                                const locked = order.status === 'cancelled' || order.status === 'delivered'
                                const isOpen = openID === order._id

                                return (
                                    <Fragment key={order._id}>
                                        <tr>
                                            <td>
                                                <button className="link_btn" onClick={() => setOpenID(isOpen ? null : order._id)}>
                                                    #{order._id.slice(-6).toUpperCase()} {isOpen ? '▲' : '▼'}
                                                </button>
                                            </td>
                                            <td>
                                                {order.user?.name || 'Deleted user'}
                                                <br />
                                                <small>{order.user?.email}</small>
                                            </td>
                                            <td>₦{order.totalAmount.toLocaleString()}</td>
                                            <td>{order.paymentStatus}</td>
                                            <td>
                                                <select
                                                    value={order.status}
                                                    disabled={locked}
                                                    onChange={(e) => handleStatusChange(order._id, e.target.value)}
                                                >
                                                    {STATUSES.map((s) => (
                                                        <option key={s} value={s}>{s}</option>
                                                    ))}
                                                </select>
                                            </td>
                                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        </tr>

                                        {isOpen && (
                                            <tr className="order_detail_row">
                                                <td colSpan={6}>
                                                    <article className="order_detail">
                                                        <div>
                                                            <h4>Items</h4>
                                                            {order.items.map((item, index) => (
                                                                <div className="checkout_item" key={index}>
                                                                    {item.product?.image?.[0] && (
                                                                        <img src={item.product.image[0].url} alt={item.product.name} />
                                                                    )}
                                                                    <div>
                                                                        <p>{item.product?.name || 'Product removed'}</p>
                                                                        <p>QtyL {item.quantity}</p>
                                                                    </div>
                                                                    <p>${(item.price * item.quantity).toLocaleString()}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                        <article>
                                                            <h4>Delivery address</h4>
                                                            <p>{order.shippingAddress.fullName}</p>
                                                            <p>{order.shippingAddress.phone}</p>
                                                            <p>
                                                                {order.shippingAddress.street}, {order.shippingAddress.city} {''}
                                                                {order.shippingAddress.state}, {order.shippingAddress.country}
                                                            </p>
                                                        </article>
                                                    </article>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                )
                            })}
                        </tbody>
                    </table>
                </main>
            )}
            {totalPage > 1 && (
                <article className="pagina">
                    <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
                    <span>Page {page} of {totalPage}</span>
                    <button onClick={() => setPage(page + 1)} disabled={page >= totalPage}>Next</button>
                </article>
            )}
        </main>
    )
}