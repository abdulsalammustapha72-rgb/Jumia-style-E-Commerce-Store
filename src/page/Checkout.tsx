import { useState, useEffect, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SEO } from "../component/SEO";
import { api } from "../api/Axios";
import axios from "axios";
import './style.css'

type CartItem = {
    product: {
        _id: string,
        name: string,
        image: { url: string, public_id: string }[],
        price: number
    } | null,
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

export const Checkout = () => {
    const [items, setItems] = useState<CartItem[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [placing, setPlacing] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [address, setAddress] = useState<ShippingAddress>({
        fullName: '',
        phone: '',
        country: 'Nigeria',
        state: '',
        city: '',
        street: ''
    })

    const navigate = useNavigate()

    useEffect(() => {
        const fetchCartsAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/cart')
                const cartItems: CartItem[] = response.data.cart?.items || []
                setItems(cartItems.filter(item => item.product))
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
        fetchCartsAPI()
    }, [])

    const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
        setAddress(prev => ({...prev, [e.target.name]:e.target.value}))
    }

    const handlePlaceOrder = async (e: React.SubmitEvent): Promise<void> => {
        e.preventDefault()
        setError('')
        setPlacing(true)

        try {
            const response = await api.post('/api/order/create-order', {
                shippingAddress: address
            })
            setSuccess(response.data.message)
            setTimeout(() => {
                navigate(`/payment/${response.data.order._id}`)
            }, 1500)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        }
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

    if (loading) {
        return <p>Loading</p>
    }

    if (items.length === 0 && !success) {
        return (
            <article className="cart_empty">
                <h2>Your cart is empty</h2>
                {error && <p className="error">{error}</p>}
                <Link to={'/product'}>Continue shopping</Link>
            </article>
        )
    }

    return (
        <main className="checkout">
            <SEO title='Checkout' description='Review your order and provide your shipping address to complete the checkout process.' noIndex />
            <h1>Checkout</h1>
            <section>
                <h3>Order Summary</h3>
                {items.map((item) => (
                    <article className="checkout_it" key={item.product!._id}>
                        <img src={item.product!.image[0].url} alt={item.product!.name} />
                        <article>
                            <p>{item.product!.name}</p>
                            <p>Qty: {item.quantity}</p>
                        </article>
                        <div>
                            <p>₦{(item.price * item.quantity).toLocaleString()}</p>
                        </div>
                    </article>
                ))}
                <h2>Total: ₦{total.toLocaleString()}</h2>
            </section>
            <form onSubmit={handlePlaceOrder}>
                <h3>Delivery address</h3>
                <input name="fullName" value={address.fullName} onChange={handleChange} placeholder="Full name" required />
                <input name="phone" type="tel" value={address.phone} onChange={handleChange} placeholder="Phone number" required />
                <input name="country" value={address.country} onChange={handleChange} placeholder="Country" required />
                <input name="state" value={address.state} onChange={handleChange} placeholder="State" required />
                <input name="city" value={address.city} onChange={handleChange} placeholder="city" required />
                <input name="street" value={address.street} onChange={handleChange} placeholder="Street address" required />
                {success && <p className="success">{success}</p>}
                {error && <p className="error">{error}</p>}

                <button className="checkout_btn" type="submit" disabled={placing}>
                    {placing ? 'Placing order....' : 'Place order'}
                </button>
            </form>
        </main>
    )
}