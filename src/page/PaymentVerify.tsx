import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { api } from '../api/Axios'
import './style.css'

export const PaymentVerify = () => {
    const [searchParams] = useSearchParams()
    const reference = searchParams.get('reference')

    const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading')
    const [message, setMessage] = useState<string>('')
    const [orderId, setOrderId] = useState<string>('')

    useEffect(() => {
        const verifyPaymentAPI = async (): Promise<void> => {
            if (!reference) {
                setStatus('failed')
                setMessage('No payment reference found.')
                return
            }

            try {
                const response = await api.post('/api/payment/verify-payment', { reference })
                setOrderId(response.data.order?._id || '')
                setMessage(response.data.message)
                setStatus('success')
            } catch (error) {
                setStatus('failed')
                if (axios.isAxiosError(error)) {
                    return setMessage(error.response?.data?.message || error.message)
                } else {
                    return setMessage('Something went wrong, Please try again.')
                }
            }
        }
        verifyPaymentAPI()
    }, [reference])

    if (status === 'loading') {
        return <p>Confirming your payment...</p>
    }

    return (
        <main className="payment">
            {status === 'success' ? (
                <>
                    <h2>Payment successful</h2>
                    <p>{message}</p>
                    {orderId && <Link to={`/order/${orderId}`}>View Order</Link>}
                    <br />
                    <Link to='/orders'>My orders</Link>
                </>
            ) : (
                    <>
                        <h2>Payment failed</h2>
                        <p className="error">{message}</p>
                        <Link to='orders'>Go to my orders to try again</Link>
                    </>
            )}
        </main>
    )
}