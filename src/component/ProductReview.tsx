import { useState, useEffect } from 'react'
import axios from 'axios'
import { api } from '../api/Axios'
import './Styles/ComponentStyles.css'

type ReviewType = {
    _id: string,
    name: string,
    rating: number,
    comment: string,
    createdAt: string
}

type Eligibility = {
    canReview: boolean,
    reason: string
}

const Stars = ({ value }: { value: number }) => (
    <div className='stars'>
        {'⭐'.repeat(value)}
        {'☆'.repeat(5-value)}
    </div>
)

export const ProductReviews = ({ productID }: { productID: string }) => {
    const [reviews, setReviews] = useState<ReviewType[]>([])
    const [eligibility, setEligibility] = useState<Eligibility | null>(null)
    const [rating, setRating] = useState<number>(5)
    const [comment, setComment] = useState<string>('')
    const [submitting, setSubmitting] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchReviews = async (): Promise<void> => {
            try {
                const response = await api.get(`/api/review/product/${productID}`)
                setReviews(response.data.reviews || [])
            } catch (error) {
                console.log(error)
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Unable to load reviews.')
                }
            }
        }

        const fetchEligibility = async (): Promise<void> => {
            try {
                const response = await api.get(`/api/review/can-review/${productID}`)
                setEligibility(response.data)
            } catch (error) {
                setEligibility(null)
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Sonmething went wrong, Please try again')
                }
            }
        }
        fetchReviews()
        fetchEligibility()
    }, [productID])

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>): Promise<void> => {
        e.preventDefault()
        setSuccess('')
        setError('')
        setSubmitting(true)

        try {
            const response = await api.post('/api/review', {
                product: productID,
                rating,
                comment
            })
            setSuccess(response.data.message)
            setComment('')
            setEligibility({ canReview: false, reason: 'You have already reviewed this product.'})
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        } finally {
            setSubmitting(false)
        }
    }

    const average = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0
    
    return (
        <section className="reviews">
            <h3>Customer reviews</h3>
            {reviews.length > 0 && (
                <p>
                    <Stars value={Math.round(average)} />{average.toFixed(1)}({reviews.length}){' '}
                    {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
            )}
            {reviews.length === 0 && <p>No reviews yet.</p>}

            {reviews.map((review) => (
                <article className="review_item" key={review._id}>
                    <p>
                        <strong>{review.name}</strong><span className='verified'>✔ Verified purchase</span>
                    </p>
                    <Stars value={review.rating} />
                    <p>{review.comment}</p>
                    <small>{new Date(review.createdAt).toLocaleDateString()}</small>
                </article>
            ))}
            {eligibility?.canReview && (
                <form onSubmit={handleSubmit} className='review_form'>
                    <h4>Write a review</h4>
                    <div className="rating_picker">
                        {[1, 2, 3, 4, 5].map((n) => (
                            <button
                                type='button'
                                key={n}
                                className={n <= rating ? 'star on' : 'star'}
                                onClick={() => setRating(n)}
                            >
                                ★
                            </button>
                        ))}
                    </div>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder='Share your experience (atleast 10 characters)'
                        required
                    />
                    {error && <p className="error">{error}</p>}
                    <button type='submit' className="checkout_btn" disabled={submitting}>
                        {submitting ? 'Submitting....' : 'Submit review'}
                    </button>
                </form>
            )}
            {eligibility && !eligibility.canReview && !success && (
                <p className="review_note">{eligibility.reason}</p>
            )}
            {success && <p className="success">{success}</p>}
        </section>
    )
}