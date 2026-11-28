import { useState, useEffect, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft } from "react-icons/fi";
import { api } from "../../api/Axios";
import axios from "axios";
import './Styles/OrderStyles.css'

type OrderItem = {
    product: { _id: string, name: string, image: { url: string, public_id: string }[] } | null,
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

type OrderType = {
    _id: string,
    items: OrderItem[],
    totalAmount: string,
    status: string,
    paymentStatus: string,
    createdAt: string,
    shippingAddress: ShippingAddress
}

export const OrderDetails = () => {
    const { id } = useParams()
    const navigate = useNavigate()

    const [order, setOrder] = useState<OrderType | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [editing, setEditing] = useState<boolean>(false)
    const [form, setForm] = useState<ShippingAddress | null>(null)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchOrderAPI = async (): Promise<void> => {
            try {
                const response = await api.get(`/api/order/${id}`)
                setOrder(response.data.order)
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
        fetchOrderAPI()
    }, [id])

    const canModify = order ? ['pending', 'processing'].includes(order.status) : false

    const startEditing = (): void => {
        if (!order) return
        setForm(order.shippingAddress)
        setEditing(true)
        setSuccess('')
        setError('')
    }

    const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
        setForm((prev) => ( prev ? {...prev, [e.target.name]: e.target.value} : prev ))
    }

    const handleSaveAddress = async (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>): Promise<void> => {
        e.preventDefault()
        if (!form) return
        setError('')

        try {
            const response = await api.patch(`/api/order/${id}/address`, {
                shippingAddress: form
            })
            setOrder((prev) => (prev ? { ...prev, shippingAddress: form } : prev))
            setEditing(false)
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong')
            }
        }
    }

    const handleCancelOrder = async (): Promise<void> => {
        if (!window.confirm('Are you sure you want to cancel this order?')) return
        setError('')

        try {
            await api.delete(`/api/order/${id}`)
            navigate('/order')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong')
            }
        }
    }

    if (loading) {
        return <p>Loading order....</p>
    }

    if (!order) {
        return <p className="error">{error || 'Order not found.'}</p>
    }

    return (
        <main className="order_details">
            <Link to='/orders'><FiArrowLeft /> Back to orders</Link>
            <h1>Order #{order._id.slice(-6).toUpperCase()}</h1>
            <p>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
            <p>Status: <span className={`status ${order.status}`}>{order.status}</span></p>
            <p>Payment: {order.paymentStatus}</p>
            
            <h3>Items</h3>
            {order.items.map((item, index) => (
                <article className="checkout_item" key={index}>
                    {item.product && <img src={item.product.image?.[0]?.url} alt={item.product.name} />}
                    <div>
                        <p>{item.product?.name || 'Product no longer available'}</p>
                        <p>Qty: {item.quantity}</p>
                    </div>
                    <p>${(item.quantity * item.price).toLocaleString()}</p>
                </article>
            ))}
            <h2>Total: ${order.totalAmount.toLocaleString()}</h2>

            <h3>Delivery address</h3>
            {!editing ? (
                <>
                    <p>{order.shippingAddress.fullName}</p>
                    <p>{order.shippingAddress.phone}</p>
                    <p>
                        {order.shippingAddress.street}, {order.shippingAddress.city}, {' '}
                        {order.shippingAddress.state}, {order.shippingAddress.country}
                    </p>
                    <p>{canModify && <button onClick={startEditing}>Change address</button>}</p>
                </>
            ) : (
                    form && (
                        <form onSubmit={handleSaveAddress} className="address_form">
                            <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="Full name" required />
                            <input name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="Phone number" required />
                            <input name="country" value={form.country} onChange={handleChange} placeholder="Country" required />
                            <input name="state" value={form.state} onChange={handleChange} placeholder="State" required />
                            <input name="city" value={form.city} onChange={handleChange} placeholder="city" required />
                            <input name="street" value={form.street} onChange={handleChange} placeholder="Street address" required />
                            <button type="submit">Save Address</button>
                            <button type="button" onClick={() => setEditing(false)}>Cancel</button>
                        </form>
                    )
            )}
            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}
            
            {canModify && (
                <button className="cancel_order" onClick={handleCancelOrder}>
                    Cancel Order
                </button>  
            )}
        </main>
    )
}