import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/Axios";
import axios from "axios";
import { ProductCard } from "../component/ProductCard";
import { ProductReviews } from "../component/ProductReview";
import { WishlistButton } from "../component/WishlistButton";
import { SEO } from "../component/SEO";
import './style.css'

type Size = {
    size: string,
    stock: number
}

type ProductType = {
    _id: string,
    name: string,
    brand: string,
    size?: Size[],
    stock: number,
    price: number,
    description: string,
    image: { url: string, public_id: string}[]
}

export const ProductDetails = () => {
    const { id } = useParams()

    const [product, setProduct] = useState<ProductType | null>(null)
    const [activeImage, setActiveImage] = useState<number>(0)
    const [related, setRelated] = useState<ProductType[]>([])
    const [selectedSize, setSelectedSize] = useState<string | null>(null)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        window.scrollTo(0, 0)
        
        const fetchProductAPI = async (): Promise<void> => {
            try {
                const response = await api.get(`/api/product/${id}`)
                setProduct(response.data.singleProduct)
                setActiveImage(0)
                setRelated(response.data.relatedProduct || [])
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    setError('Something went wrong, Please try again.')
                }
            }
        }
        fetchProductAPI()
    }, [id])

    const handleAddToCart = async (): Promise<void> => {
        try {
            setSuccess('')
            setError('')

            const response = await api.post('/api/cart/add-to-cart', {
                productID: product?._id,
                quantity: 1
            })
            setSuccess(response.data.message || 'Product added to cart.')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                setError('Something went wrong')
            }
        }
    }

    const needsSize = !!product?.size?.length

    return (
        <main>
            {product && (
                <SEO title={`${product.name} - ${product.brand}`} description={product.description}>
                    <meta property='og:type' content='product' />
                    <script type='application/ld+json'>
                        {JSON.stringify({
                            "@context": "https://schema.org/",
                            "@type": "Product",
                            "name": product.name,
                            "brand": { '@type': 'Brand', name: product.brand },
                            offer: {
                                '@type': 'Offer',
                                priceCurrency: 'NGN',
                                availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock', url: window.location.href
                            },
                            "description": product.description,
                        })}
                    </script>
                </SEO>
            )}
            {product?.image && product.image.length > 0 && (
                <section className="gallery">
                    <img
                        className="gallery_main"
                        src={product.image[activeImage]?.url}
                        alt={product.name}
                    />
                    {product.image.length > 1 && (
                        <article className="gallery_thumbs">
                            {product.image.map((img, index) => (
                                <img
                                    key={img.public_id}
                                    src={img.url}
                                    alt={`${product.name} ${index + 1}`}
                                    className={`gallery_thumb ${index === activeImage ? 'active' : ''}`}
                                    onClick={() => setActiveImage(index)}
                                />
                            ))}
                        </article>
                    )}
                </section>
            )}
            <h1>{product?.name} {product?._id && <WishlistButton productId={product?._id} />}</h1>
            <p>{product?.brand}</p>
            <p>₦{product?.price.toLocaleString()}</p>
            <p>{product?.stock ? `${product?.stock} in stock` : 'Out of stock'}</p>

            {needsSize && (
                <article>
                    <h2>SIZE</h2>
                    <div>
                        {product.size!.map((s) => (
                            <button
                                key={s.size}
                                type='button'
                                disabled={s.stock === 0}
                                className={`size_btn ${selectedSize === s.size ? 'active' : ''}${s.stock === 0 ? 'sold_out' : ''}`}
                                onClick={() => setSelectedSize(s.size)}
                            >
                                {s.size}
                            </button>
                        ))}
                    </div>
                </article>
            )}
            <h3>Description</h3>
            <p>{product?.description}</p>
            
            {product?._id && (
                <ProductReviews key={product._id} productID={product._id} />
             )}
            <button
                onClick={handleAddToCart}
                disabled={product?.stock === 0 || (needsSize && !selectedSize)}
                className='add-cart'
            >
                Add to Cart
            </button>
            {related.length > 0 && (
                <section>
                    <h3>You may also like</h3>
                    <article>
                        {related.map((p) => (
                            <ProductCard key={p._id} product={p} />
                        ))}
                    </article>
                </section>
            )}
            {success && <p className='success'>{success}</p>}
            {error && <p className='error'>{error}</p>}
        </main>
    )
}