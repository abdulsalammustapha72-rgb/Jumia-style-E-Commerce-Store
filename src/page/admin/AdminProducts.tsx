import { useEffect, useState } from "react"
import axios from "axios"
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

const categories = ['Phones', 'Fashion', 'Electronics', 'Home', 'Beauty', 'Gaming']

type ProductType = {
    _id: string,
    name: string,
    brand: string,
    category: string,
    price: number,
    size?: string | undefined,
    stock: number,
    description: string,
    image: { url: string, public_id: string }[]
}

const emptyForm = {
    name: '',
    brand: '',
    category: '',
    price: '',
    size: '',
    stock: '',
    description: ''
}

export const AdminProducts = () => {
    const [products, setProducts] = useState<ProductType[]>([])
    const [totalPage, setTotalPage] = useState<number>(1)
    const [page, setPage] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(true)
    const [form, setForm] = useState(emptyForm)
    const [files, setFiles] = useState<File[]>([])
    const [existingImage, setExistingImage] = useState<{ url: string, public_id: string }[]>([])
    const [editingID, setEditingID] = useState<string | null>(null)
    const [saving, setSaving] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchProductsAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/product', {
                    params: {
                        page,
                        limit: 10
                    }
                })
                setProducts(response.data.products || [])
                setTotalPage(response.data.pagination.totalPage)
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong,Please try again.')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchProductsAPI()
    }, [page])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    }

    const resetForm = (): void => {
        setForm(emptyForm)
        setFiles([])
        setExistingImage([])
        setEditingID(null)
    }

    const startEdit = (product: ProductType): void => {
        setForm({
            name: product.name,
            brand: product.brand,
            category: product.category || '',
            price: String(product.price),
            size: product.size || '',
            stock: String(product.stock),
            description: product.description
        })
        setFiles([])
        setExistingImage(product.image || [])
        setEditingID(product._id)
        setSuccess('')
        setError('')
        window.scrollTo(0, 0)
    }

    const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>): Promise<void> => {
        e.preventDefault()
        setSuccess('')
        setError('')

        if (existingImage.length + files.length === 0) {
            return setError('A product needs at least one image.')
        }
        
        const data = new FormData()
        Object.entries(form).forEach(([key, value]) => data.append(key, value))
        files.forEach(file => data.append('image', file))
        if (editingID) {
            data.append('keepImages', JSON.stringify(existingImage.map(img => img.public_id)))
        }

        setSaving(true)

        try {
            if (editingID) {
                const response = await api.patch(`/api/product/${editingID}`, data)
                setProducts(prev => prev.map(p => (p._id === editingID ? response.data.product : p)))
                setSuccess(response.data.message)
            } else {
                const response = await api.post('/api/product/create-product', data)
                setProducts(prev => [response.data.product, ...prev])
                setSuccess(response.data.message)
            }
            resetForm()
        } catch (error) {
            console.log(error)
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        } finally {
            setSaving(false)
        }
    }
    
    const handleDelete = async (id: string): Promise<void> => {
        if (!window.confirm('Delete this product? This cannot be undone')) return
        setSuccess('')
        setError('')

        try {
            const response = await api.delete(`/api/product/${id}`)
            setProducts(prev => prev.filter((p) => p._id !== id))
            setSuccess(response.data.message)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        }
    }

    return (
        <main className="admin_page">
            <h1>Products</h1>
            <form onSubmit={handleSubmit} className="admin_form">
                <h3>{editingID ? 'Edit product' : 'Add product'}</h3>

                <input name="name" value={form.name} onChange={handleChange} placeholder="Name" required />
                <input name="brand" value={form.brand} onChange={handleChange} placeholder="Brand" required />
                <select name="category" value={form.category} onChange={handleChange} required>
                    <option value="">Select category</option>
                    {categories.map((c) => (
                        <option value={c} key={c}>{c}</option>
                    ))}
                </select>
                <input name='price' type="number" min={0} value={form.price} onChange={handleChange} placeholder="Price (₦)" required />
                <input name='size' value={form.size} onChange={handleChange} placeholder='Size' />
                <input name='stock' type="number" min={0} value={form.stock} onChange={handleChange} placeholder="Stock" required />
                <input name='description' type='text' value={form.description} onChange={handleChange} placeholder='Description' required />
                <label>
                    Add images (you can pick more than once)
                    <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                            const selected = Array.from(e.target.files || [])
                            setFiles(prev => [...prev, ...selected])   
                            e.target.value = ''        
                        }}
                    />
                </label>
                {existingImage.length > 0 && (
                    <section>
                        <p>Current images</p>
                        {existingImage.map(img => (
                            <div key={img.public_id}>
                                <img className="thumb" src={img.url} alt="" />
                                <button
                                    type="button"
                                    onClick={() => setExistingImage(prev => prev.filter(i => i.public_id !== img.public_id))}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </section>
                )}
                {files.length > 0 && (
                    <section>
                        <p>New images to upload</p>
                        {files.map((file, index) => (
                            <div key={`${file.name}-${index}`}>
                                <span>{file.name}</span>
                                <button type="button" onClick={() => setFiles(prev => prev.filter((_, i) => i !== index))}>
                                    Remove
                                </button>
                            </div>
                        ))}
                    </section>
                )}
                {success && <p className="success">{success}</p>}
                {error && <p className="error">{error}</p>}

                <section className="form_actions">
                    <button
                        type="submit"
                        className="checkout_btn"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : editingID ? 'Update product' : 'Add product'}
                    </button>
                    {editingID && (
                        <button type="button" onClick={resetForm}>Cancel edit</button>
                    )}
                </section>
            </form>
            {loading && <p>Loading products...</p>}

            {products.length > 0 && (
                <section className="table_wrap">
                    <table className="admin_table">
                        <thead>
                            <tr>
                                <th>Image</th>
                                <th>Name</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product._id}>
                                    <td>
                                        {product.image?.[0] && (
                                            <img className="thumb" src={product.image[0].url} alt={product.name} />
                                        )}
                                    </td>
                                    <td>
                                        {product.name}
                                        <br />
                                        <small>{product.brand}</small>
                                    </td>
                                    <td>{product.category || '-'}</td>
                                    <td>₦{product.price.toLocaleString()}</td>
                                    <td>{product.stock}</td>
                                    <td>
                                        <button type="button" className="link_btn" onClick={() =>  startEdit(product)}>Edit</button>
                                        {'·'}
                                        <button type="button" className="link_btn danger" onClick={() => handleDelete(product._id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
            {totalPage > 1 && (
                <article className="pagination">
                    <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
                    <span>Page {page} of {totalPage}</span>
                    <button onClick={() => setPage(page + 1)} disabled={page >= totalPage}>Next</button>
                </article>
            )}
        </main>
    )
}