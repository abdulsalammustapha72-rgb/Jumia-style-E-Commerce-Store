import { useState, useEffect } from "react"
import axios from "axios"
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

type ReviewType = {
    _id: string,
    name: string,
    email: string,
    rating: number,
    comment: string,
    approved: boolean,
    createdAt: string,
    product: { name: string } | null
}

export const Reviews = () => {
    const [reviews, setReviews] = useState<ReviewType[]>([])
    const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('all')
    const [loading, setLoading] = useState<boolean>(true)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchReviewsAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/review')
                setReviews(response.data.reviews || [])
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
        fetchReviewsAPI()
    }, [])

    const approve = async (id: string): Promise<void> => {
        setSuccess('')
        setError('')

        try {
            const response = await api.patch(`/api/review/${id}/approve`)
            setReviews((prev) => prev.map((r) => r._id === id ? { ...r, approved: true } : r))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }

    const remove = async (id: string): Promise<void> => {
        if (!window.confirm('Delete this review')) return
        setSuccess('')
        setError('')

        try {
            const response = await api.delete(`/api/review/${id}`)
            setReviews((prev) => prev.filter((r) => r._id !== id))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }
    
    const visible = reviews.filter((r) => filter === 'all' ? true : filter === 'approved' ? r.approved : !r.approved)

    return (
        <main className="admin_page">
            <h1>Reviews</h1>
            <section className="admin_filters">
                {(['all', 'pending', 'approved'] as const).map((f) => (
                    <button
                        key={f}
                        className={`category_chip ${filter === f ? 'active' : ''}`}
                        onClick={() => setFilter(f)}
                    >
                        {f}
                    </button>
                ))}
            </section>
            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}
            {loading && <p>Loading reviews...</p>}
            {!loading && visible.length === 0 && <p>No reviews found.</p>}

            {visible.map((review) => (
                <section className="review_item" key={review._id}>
                    <p>
                        <strong>{review.name}</strong> <small>{review.email}</small>
                        {'·'}
                        <span className="stars">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
                    </p>
                    <p><small>On: {review.product?.name || 'Unknown product'}</small></p>
                    <p>{review.comment}</p>
                    <p>
                        <span className={`status ${review.approved ? 'paid' : 'pending'}`}>
                            {review.approved ? 'approved' : 'pending'}
                        </span>{''}
                        <small>{new Date(review.createdAt).toLocaleDateString()}</small>
                    </p>
                    <article>
                        {!review.approved && (
                            <button className="link_btn" onClick={() => approve(review._id)}>Approve</button>
                        )}
                        {!review.approved && '-'}
                        <button className="link_btn danger" onClick={() => remove(review._id)}>Delete</button>
                    </article>
                </section>
            ))}
        </main>
    )
}