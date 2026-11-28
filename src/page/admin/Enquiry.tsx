import { useState, useEffect } from "react"
import axios from 'axios'
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

type EnquiryType = {
    _id: string,
    name: string,
    email: string,
    message: string
    status: 'pending' | 'contacted' | 'closed'
    createdAt: string
}

const STATUSES = ['pending', 'contacted', 'closed'] as const

export const Enquiry = () => {
    const [enquiries, setEnquiries] = useState<EnquiryType[]>([])
    const [statusFilter, setStatusFilter] = useState<string>('')
    const [openID, setOpenID] = useState<string | null>(null)
    const[loading, setLoading] = useState<boolean>(true)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchEnquiriesAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/enquiry', {
                    params: {
                        status: statusFilter || undefined
                    }
                })
                setEnquiries(response.data.enquiries || [])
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
        fetchEnquiriesAPI()
    }, [statusFilter])

    const updateStatus = async (id: string, status: string): Promise<void> => {
        setSuccess('')
        setError('')

        try {
            const response = await api.patch(`/api/enquiry/${id}/status`, { status })
            setEnquiries((prev) => prev.map((e) => e._id === id ? { ...e, status: status as EnquiryType['status'] } : e))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }

    const deleteEnquiry = async (id: string): Promise<void> => {
        if (!window.confirm('Delete this enquiry? This cannot be undone')) return 

        setSuccess('')
        setError('')

        try {
            const response = await api.delete(`/api/enquiry/${id}`)
            setEnquiries((prev) => prev.filter((e) => e._id !== id))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }

    return (
        <main className="admin_page">
            <h1>Enquiries ({enquiries.length})</h1>
            <section className="admin_filters">
                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All enquiries</option>
                    {STATUSES.map((s) => (
                        <option value={s} key={s}>{s}</option>
                    ))}
                </select>
            </section>

            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}
            {loading && <p>Loading enquiries...</p>}
            {!loading && !error && enquiries.length === 0 && <p>No enquiries found.</p>}

            {enquiries.length > 0 && (
                <section className="table_wrap">
                    <table className="admin_t">
                        <thead>
                            <tr>
                                <th>From</th>
                                <th>Message</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {enquiries.map((enquiry) => (
                                <tr key={enquiry._id}>
                                    <td>
                                        {enquiry.name}
                                        <br />
                                        <small>
                                            <a href={`mailto: ${enquiry.email}`}>{enquiry.email}</a>
                                        </small>
                                    </td>
                                    <td>
                                        {openID === enquiry._id
                                            ? enquiry.message
                                            : enquiry.message.length > 60
                                                ? `${enquiry.message.slice(0, 60)}...`
                                                : enquiry.message}
                                        {enquiry.message.length > 60 && (
                                            <>
                                                {''}
                                                <button
                                                    className="link_btn"
                                                    onClick={() => setOpenID(openID === enquiry._id ? null : enquiry._id)}
                                                >
                                                    {openID === enquiry._id ? 'Show less' : 'Read more'}
                                                </button>
                                            </>
                                        )}
                                    </td>
                                    <td>{new Date(enquiry.createdAt).toLocaleDateString()}</td>
                                    <td>
                                        <select
                                            value={enquiry.status}
                                            onChange={(e) => updateStatus(enquiry._id, e.target.value)}
                                        >
                                            {STATUSES.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <button className="link_btn danger" onClick={() => deleteEnquiry(enquiry._id)}>
                                        Delete
                                    </button>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
        </main>
    )
}