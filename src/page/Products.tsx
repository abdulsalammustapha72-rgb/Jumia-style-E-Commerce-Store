import { useState, useEffect } from "react"
import { SEO } from "../component/SEO"
import axios from "axios"
import { api } from "../api/Axios"
import { ProductCard, type Product } from "../component/ProductCard"
import './style.css'

const categories = ['Phone', 'Fashion', 'Electronics', 'Home', 'Beauty', 'Gaming']

export const Products = () => {
    const [products, setProducts] = useState<Product[]>([])
    const [totalPage, setTotalPage] = useState<number>(1)
    const [totalProducts, setTotalProduct] = useState<number>(0)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')
    const [searchInput, setSearchInput] = useState<string>('')
    const [search, setSearch] = useState<string>('')
    const [category, setCategory] = useState<string>('')
    const [sort, setSort] = useState<string>('Newest product')
    const [page, setPage] = useState<number>(1)

    useEffect(() => {
        const fetchProductsAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/product', {
                    params: {
                        search: search || undefined,
                        category: category || undefined,
                        sort,
                        page,
                        limit: 12
                    }
                })
                setProducts(response.data.products || [])
                setTotalPage(response.data.pagination.totalPage)
                setTotalProduct(response.data.pagination.totalProducts)
                setError('')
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
        fetchProductsAPI()
    }, [search, category, sort, page])

    const handleSearch = (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
        e.preventDefault()
        setSearch(searchInput.trim())
        setPage(1)
    }

    const chooseCategory = (value: string): void => {
        setCategory(value)
        setPage(1)
    }

    const changeSort = (value: string): void => {
        setSort(value)
        setPage(1)
    }

    const goToPage = (value: number): void => {
        setPage(value)
        window.scrollTo(0, 0)
    }

    return (
        <main className="products_page">
            <SEO title={category || 'All products'} description='Welcome to our E-Commerce Store, where you can find a wide range of products at great prices. Shop now and enjoy fast delivery to your door.' />
            <h1>{category || 'All products'}</h1>

            <form onSubmit={handleSearch} className="filter_bar">
                <input
                    type={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search products or brand"
                />
                <button
                    type='submit'
                >
                    Search
                </button>
                <article className="category_row">
                    <button
                        className={`categoru_chip ${category ? 'active' : ''}`}
                        onClick={() => chooseCategory('')}
                    >
                        All
                    </button>
                    {categories.map(c => (
                        <button
                            key={c}
                            className={`category_chip ${category === c ? 'active' : ''}`}
                            onClick={() => chooseCategory(c)}
                        >
                            {c}
                        </button>
                    ))}
                </article>
                <article className="result_bar">
                    <p>{totalProducts} products</p>

                    <select value={sort} onChange={(e) => changeSort(e.target.value)}>
                        <option value="Newest product">Newest</option>
                        <option value="priceAsc">Price: Low to High</option>
                        <option value="priceDesc">Price: High to Low</option>
                    </select>
                </article>
                {loading && <p>Loading products...</p>}
                {error && <p className="error">{error}</p>}
                {!loading && !error && products.length === 0 && <p>No product found</p>}

                <article className="product_grid">
                    {products.map((product) => (
                        <ProductCard key={product._id} product={product} />
                    ))}
                </article>
                {totalPage > 1 && (
                    <article className="pagination">
                        <button onClick={() => goToPage(page - 1)} disabled={page <= 1}>
                            Previos
                        </button>
                        <div>Page {page} of {totalPage}</div>
                        <button onClick={() => goToPage(page + 1)} disabled={page >= totalPage}>
                            Next
                        </button>
                    </article>
                )}
            </form>
        </main>
    )
}