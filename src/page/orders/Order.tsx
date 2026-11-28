import { useState, useEffect } from "react";
import { Link } from 'react-router-dom'
import { SEO } from "../../component/SEO";
import { api } from "../../api/Axios";
import axios from "axios";
import './Styles/OrderStyles.css'

type OrderItem = {
    product: {
        _id: string,
        name: string,
        image: { url: string, public_id: string }[]
    } | null,
    quantity: number,
    price: number
}

type OrderType = {
    _id: string,
    items: OrderItem[],
    totalAmount: number,
    status: string,
    paymentStatus: string,
    createdAt: string
}

export const Order = () => {
    const [orders, setOrder] = useState<OrderType[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchOrdersAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/order')
                setOrder(response.data.orders || [])
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong, Please try again')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchOrdersAPI()
    }, [])

    if (loading) {
        return <p>Loading orders</p>
    }

    if (error) {
        return <p className="error">{error}</p>
    }

    if (orders.length === 0) {
        return (
            <article className="cart_empty">
                <h2>You have no orders yet</h2>
                <Link to='/product'>Start shopping</Link>
            </article>
        )
    }

    return (
        <main className="orders">
            <SEO title='My Orders' description='View your order history and track the status of your orders.' noIndex />
            <h1>My Orders</h1>

            {orders.map((order) => (
                <Link to={`/order/${order._id}`} key={order._id} className="order_card" >
                    <article className="order_top">
                        <p>Order #{order._id.slice(-6).toUpperCase()}</p>
                        <span className={`status ${order.status}`}>{order.status}</span>
                    </article>

                    <article className="order_images">
                        {order.items.slice(0, 3).map((item, index) => item.product ? (
                            <img key={index} src={item.product.image[0]?.url} alt={item.product.name} />
                        ) : null
                        )}
                        {order.items.length > 3 && <span>+{order.items.length - 3}</span>}
                    </article>
                    <article className="order_bottom">
                        <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                        <p>${order.totalAmount.toLocaleString()}</p>
                    </article>
                </Link>
            ))}
        </main>
    )
}