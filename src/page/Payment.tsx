import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { SEO } from '../component/SEO'
import axios from 'axios'
import { api } from '../api/Axios'
import './style.css'

type OrderType = {
    _id: string,
    totalAmount: number,
    status: string,
    paymentStatus: string,
    items: { product: { name: string, image: { url: string, public_id: string }[] } | null; quantity: number, price: number }[]
}

export const Payment = () => {
    const { id } = useParams()

    const [order, setOrder] = useState<OrderType | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [paying, setPaying] = useState<boolean>(false)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchOrdersAPI = async (): Promise<void> => {
            try {
                const response = await api.get(`/api/order/${id}`)
                setOrder(response.data.order)
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchOrdersAPI()
    }, [id])

    const handlePayment = async (): Promise<void> => {
        setError('')
        setPaying(true)

        try {
            const response = await api.post('api/payment/initialize-payment', {
                orderID: id
            })
            window.location.href = response.data.authorization_url
        } catch (error) {
            setPaying(false)
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        }
    }

    if (loading) {
        return <p>Loading...</p>
    }

    if (order?.paymentStatus === 'paid') {
        return (
            <article className='payment'>
                <h2>This order has been paid for</h2>
                <Link to='/orders'>View my orders</Link>
            </article>
        )
    }

    return (
        <main className="payment">
            <SEO title='Payment' description='Complete your payment for the order.' noIndex />
            <h1>Payment</h1>
            <p>Order #{order?._id.slice(-6).toUpperCase()}</p>

            {order?.items.map((item, index) => (
                <section className='checkout_item' key={index}>
                    {item.product && <img src={item.product.image[0]?.url} alt={item.product.name} />}
                    <article>
                        <p>{item.product?.name || 'Product no longer available'}</p>
                        <p>Qty: {item.quantity}</p>
                    </article>
                    <p>₦{(item.price * item.quantity).toLocaleString()}</p>
                </section>
            ))}
            <h2>Total: ₦{order?.totalAmount.toLocaleString()}</h2>
            {error && <p className="error">{error}</p>}
            <button className='checkout_btn' onClick={handlePayment}>
                {paying ? 'Redirecting to Paystack' : 'Pay with Paystack'}
            </button>
        </main>
    )
}