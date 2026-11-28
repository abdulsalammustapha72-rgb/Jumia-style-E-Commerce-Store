import { useState, useEffect } from "react"
import axios from "axios"
import { api } from "../../api/Axios"
import './Styles/AdminStyles.css'

type PaymentType = {
    _id: string,
    reference: string,
    amount: number,
    currency: string,
    status: string,
    paymentMethod: string,
    createdAt: string,
    user: { name: string, email: string } | null,
    order: { _id: string } | null
}

export const Payments = () => {
    const [payments, setPayments] = useState<PaymentType[]>([])
    const [totalPaid, setTotalPaid] = useState<number>(0)
    const [totalPage, setTotalPage] = useState<number>(1)
    const [statusFilter, setStatusFilter] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchPaymentsAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/payment/admin/all', {
                    params: {
                        status: statusFilter || undefined,
                        page,
                        limit: 10
                    }
                })
                setPayments(response.data.payments || [])
                setTotalPaid(response.data.totalPaid)
                setTotalPage(response.data.pagination.totalPage)
                setError('')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong, Please try again.')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchPaymentsAPI()
    }, [statusFilter, page])

    return (
        <main className="admin_page">
            <h1>Payments</h1>
            <p>Total recieved: <strong>${totalPaid.toLocaleString()}</strong></p>

            <section className="admin_filters">
                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}>
                    <option value="">All Payments</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                </select>
            </section>

            {loading && <p>Loading payments...</p>}
            {error && <p className="error">{error}</p>}
            {!loading && !error && payments.length === 0 && <p>No payments found.</p>}

            {payments.length > 0 && (
                <section className="table_wrap">
                    <table className="admin_table">
                        <thead>
                            <tr>
                                <th>Reference</th>
                                <th>Customer</th>
                                <th>Order</th>
                                <th>Amount</th>
                                <th>Method</th>
                                <th>Status</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((payment) => (
                                <tr key={payment._id}>
                                    <td><small>{payment.reference}</small></td>
                                    <td>
                                        {payment.user?.name || '-'}
                                        <br />
                                        <small>{payment.user?.email}</small>
                                    </td>
                                    <td>{payment.order ? `#${payment.order._id.slice(-6).toUpperCase()}` : '-'}</td>
                                    <td>₦{payment.amount.toLocaleString()}</td>
                                    <td>{payment.paymentMethod}</td>
                                    <td><span className={`status ${payment.status}`}>{payment.status}</span></td>
                                    <td>{new Date(payment.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
            {totalPage > 1 && (
                <article className="pagination">
                    <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
                    <span>Page {page} of {totalPage}</span>
                    <button onClick={() => setPage(page + 1)} disabled={page >= totalPage}>Next</button>
                </article>
            )}
        </main>
    )
}