import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FiHeart } from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { api } from '../api/Axios' 
import './Styles/ComponentStyles.css'

export const WishlistButton = ({ productId }: { productId: string }) => {
    const [saved, setSaved] = useState<boolean>(false)
    const [busy, setBusy] = useState<boolean>(false)
    const navigate = useNavigate()

    useEffect(() => {
        const checkWishlist = async (): Promise<void> => {
            try {
                const response = await api.get('/api/wishlist')
                const list: { _id: string, product: { _id: string } | null }[] = response.data.wishlist || []
                setSaved(list.some((item) => item.product?._id === productId))
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    if (error.response?.status == 400) {
                        setSaved(true)
                    }
                }
            } finally {
                setBusy(false)
            }
        }
        checkWishlist()
    }, [productId])

    const toggle = async (): Promise<void> => {
        if (busy) return
        setBusy(true)

        try {
            if (saved) {
                await api.delete(`/api/wishlist/${productId}`)
                setSaved(false)
            } else {
                await api.post('/api/wishlist', { 
                    productID: productId
                })
                setSaved(true)
            }
        } catch (error) {
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                navigate('/login')
            } 
        } finally {
            setBusy(false)
        }
    }

    return (
        <button
            type='button'
            className='wishlist_btn'
            onClick={toggle}
            aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}
        >
            {saved ? <FaHeart color='#f68b1e' /> : <FiHeart />}
        </button>
    )
}