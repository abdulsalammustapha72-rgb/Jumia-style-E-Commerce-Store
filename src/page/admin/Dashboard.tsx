import { useState, useEffect } from "react"
import { Link } from 'react-router-dom'
import axios from 'axios'
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

type RecentOrder = {
    _id: string,
    user: { name: string, email: string } | null,
    totalAmount: number,
    status: string,
    paymentStatus: string,
    createdAt: string
}

type Stats = {
    totalUsers: number,
    totalProducts: number,
    lowStockProducts: number,
    totalOrders: number,
    pendingOrders: number,
    deliveredOrders: number,
    totalPayments: number,
    paidPayments: number,
    totalReviews: number,
    pendingReviews: number,
    totalRevenue: number,
    recentOrders: RecentOrder[]
}

type StatCardProps = {
    title: string,
    value: string | number,
    note?: string,
    to: string
}

const StatCard = ({ title, value, note, to }: StatCardProps) => (
    <Link to={to} className="stat_card">
        <p className="stat_title">{title}</p>
        <h2 className="stat_value">{value}</h2>
        {note && <p className="stat_note">{note}</p>}
    </Link>
)

export const Dashboard = () => {
    const [stats, setStats] = useState<Stats | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchStats = async (): Promise<void> => {
            try {
                const response = await api.get('/api/dashboard/stats')
                setStats(response.data.dashboard)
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
        fetchStats()
    }, [])

    if (loading) {
        return <p>Loading dashboard...</p>
    }

    if (error || !stats) {
        return <p className="error">{error || 'Unable to load dashboard'}</p>
    }

    return (
        <main className="dashboard">
            <h1>Dashboard</h1>
            <section className="stat_grid">
                <StatCard
                    title='Revenue'
                    value={`₦${stats.totalRevenue.toLocaleString()}`}
                    note="From paid payments"
                    to='/admin/payments'
                />
                <StatCard
                    title='Orders'
                    value={stats.totalOrders}
                    note={`₦${stats.pendingOrders} pending . ${stats.deliveredOrders} delivered`}
                    to='/admin/Orders'
                />
                <StatCard
                    title="Payments"
                    value={stats.totalPayments}
                    note={`${stats.paidPayments} paid`}
                    to="/admin/payments"
                />
                <StatCard
                    title="Users"
                    value={stats.totalUsers}
                    to="/admin/users"
                />
                <StatCard
                    title="Products"
                    value={stats.totalProducts}
                    note={`${stats.lowStockProducts} low on stock`}
                    to='/admin/product'
                />
                <StatCard
                    title="Reviews"
                    value={stats.totalReviews}
                    note={`${stats.pendingReviews} waiting for approval`}
                    to="/admin/reviews"
                />
            </section>
            <section className="recent">
                <article className="section_head">
                    <h2>Recent orders</h2>
                    <Link to='/admin/orders'>See all</Link>
                </article>
                {stats.recentOrders.length === 0 ? (
                    <p>No orders yet.</p>
                ) : (
                        <article className="table_wrap">
                            <table className="admin_table">
                                <thead>
                                    <tr>
                                        <th>Order</th>
                                        <th>Customer</th>
                                        <th>Total</th>
                                        <th>Status</th>
                                        <th>Payment</th>
                                        <th>Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats.recentOrders.map((order) => (
                                        <tr key={order._id}>
                                            <td>#{order._id.slice(-6).toUpperCase()}</td>
                                            <td>{order.user?.name || 'Deleted user'}</td>
                                            <td>₦{order.totalAmount.toLocaleString()}</td>
                                            <td>
                                                <span className={`status ${order.status}`}>{order.status}</span>
                                            </td>
                                            <td>{order.paymentStatus}</td>
                                            <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </article>
                )}
            </section>
        </main>
    )
}