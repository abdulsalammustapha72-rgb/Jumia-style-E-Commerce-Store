import { Link } from "react-router-dom"
import './Styles/ComponentStyles.css'

export type Product = {
    _id: string,
    name: string,
    brand: string,
    stock: number,
    price: number,
    image: { url: string, public_id: string}[]
}

export const ProductCard = ({ product }: { product: Product }) => (
    <Link to={`/product/${product._id}`} className="product_link">
        <article>
            <img src={ product.image?.[0]?.url } alt={ product.name } />
            <h3>{product.name}</h3>
            <p>{product.brand}</p>
            <p
               className={product.stock > 0 ? '' : 'out'}
            >
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </p>
            <p>₦{product.price.toLocaleString()}</p>
        </article>
    </Link>
)