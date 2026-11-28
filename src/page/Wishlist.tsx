import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { SEO } from "../component/SEO"
import axios from "axios"
import { api } from "../api/Axios"
import { ProductCard } from "../component/ProductCard"
import './style.css'

type ProductType = {
    _id: string,
    name: string,
    brand: string,
    stock: number,
    price: number,
    image: { url: string, public_id: string }[]
}

type WishlistItem = {
    _id: string,
    product: ProductType | null
}

export const Wishlist = () => {
    const [items, setItems] = useState<WishlistItem[]>([])
    const [loading, setLoading] = useState<boolean>(true)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchWishlistAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/wishlist')
                const list: WishlistItem[] = response.data.wishlist || []
                setItems(list.filter((item) => item.product))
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
        fetchWishlistAPI()
    }, [])

    const removeItem = async (productID: string): Promise<void> => {
        setSuccess('')
        setError('')

        try {
            await api.delete(`/api/wishlist/${productID}`)
            setItems(items.filter((item) => item._id !== productID))
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }

    const addToCart = async (productID: string): Promise<void> => {
        setSuccess('')
        setError('')

        try {
            const response = await api.post('/api/cart', {
                productId: productID,
                quantity: 1
            })
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong, Please try again.')
            }
        }
    }

    if (loading) {
        return <p>Loading wishlist...</p>
    }

    if (items.length === 0) {
        return (
            <article className="cart_empty">
                <h2>Your wishlist is empty</h2>
                {error && <p className="error">{error}</p>}
                <Link to='/product'>Browse products</Link>
            </article>
        )
    }

    return (
        <main className="wishlist">
            <SEO title='My Wishlist' description='View and manage your wishlist items.' noIndex />
            <h1>My Wishlist ({items.length})</h1>
            {success && <p className="success">{success}</p>}
            {error && <p className="error">{error}</p>}

            <section className="product_grid">
                {items.map((item) =>  {
                    const product = item.product!
                    return (
                        <article className="wishlist_item" key={product._id}>
                        <ProductCard product={product} />
                        <button
                            className="add_cart"
                            onClick={() => addToCart(product._id)}
                            disabled={product.stock === 0}
                        >
                            {product.stock === 0 ? 'Out of stock' : 'Add to Cart'}
                        </button>
                        <button
                            className="remove"
                            onClick={() => removeItem(product._id)}
                        >
                            Remove
                        </button>
                    </article>
                        )
                })}
            </section>
        </main>
    )
}