import { useState, useEffect } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { api } from '../../api/Axios'
import axios from 'axios'

export const ProtectedRoute = () => {
    const [status, setStatus] = useState<'loading' | 'authed' | 'guest'>('loading')
    const location = useLocation()

    useEffect(() => {
        const checkAuth = async (): Promise<void> => {
            try {
                await api.get('/api/user/profile')
                setStatus('authed')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setStatus('guest')
                }
            }
        } 
        checkAuth()
    }, [])

    if (status === 'loading') {
        return <p>Loading...</p>
    }

    if (status === 'guest') {
        return <Navigate to='/login' replace state={{ from: location }} />
    }

    return <Outlet />
} 