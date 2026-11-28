import { useState, useEffect } from "react"
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '../component/SEO'
import { api } from "../api/Axios"
import axios from 'axios'
import './style.css'

type CartProduct = {
    _id: string,
    name: string,
    price: number,
    image: { url: string, public_id: string }[],
    stock: number
}

type CartItem = {
    product: CartProduct | null,
    quantity: number,
    price: number
}

export const Cart = () => {

    const [items, setItems] = useState<CartItem[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    const navigate = useNavigate()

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
    
    useEffect(() => {
        fetchCartsAPI()
    }, [])

    const updateQuantity = async (productID: string, quantity: number): Promise<void> => {
        if (quantity < 1) return
        setError('')
        
        try {
            await api.put(`/api/cart/update-cart/${productID}`, {
                quantity
            })
            fetchCartsAPI()
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                setError('Something went wrong.')
            }
        }
    }

    const removeItem = async (productID: string): Promise<void> => {
        setError('')

        try {
            await api.delete(`/api/cart/${productID}`)
            fetchCartsAPI()
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        }
    }

    const total = items.reduce((sum, item) => sum + (item.product?.price || 0) * item.quantity, 0)

    if (loading) {
        return <p>Loading cart...</p>
    }

    if (items.length === 0) {
        return (
            <article>
                <h2>Your cart is empty</h2>
                {error && <p className="error">{error}</p>}
                <Link to='/product'>Continue shopping</Link>  
            </article>
        )
    }

    return (
        <main>
            <SEO title='Shopping Cart' description='View the items in your shopping cart and proceed to checkout.' noIndex />
            <h1>Cart {items.length}</h1>
            {error && <p className="error">{error}</p>}
            {items.map((item) => {
                const product = item.product!
                return (
                    <section className="cart_item" key={product._id}>
                        <img src={product.image[0].url} alt={product.name} />
                        <article className="cart_info">
                            <Link to={`/product/${product._id}`} >
                                <h3>{product.name}</h3>
                            </Link>
                            <p>₦{product.price.toLocaleString()}</p>
                            <div className="qty">
                                <button
                                    onClick={() => updateQuantity(product._id, item.quantity - 1)}
                                    disabled={item.quantity === 1}
                                >
                                    -
                                </button>
                                <span>{item.quantity}</span>
                                <button
                                    onClick={() => updateQuantity(product._id, item.quantity + 1)}
                                    disabled={item.quantity >= product.stock}
                                >
                                    +
                                </button>
                            </div>
                        </article>
                        <button
                            className="remove"
                            onClick={() => removeItem(product._id)}
                        >
                            Remove
                        </button>
                    </section>
                )
            })}
            <section className="cart-summary">
                <h2>Total: ₦{total.toLocaleString()}</h2>
                <button className="checkout-btn" onClick={() => navigate('/checkout')}>
                    Checkout
                </button>
            </section>
        </main>
    )
}