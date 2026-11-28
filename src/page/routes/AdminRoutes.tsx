import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { api } from "../../api/Axios";
import axios from "axios";

export const AdminRoutes = () => {
    const [status, setStatus] = useState<'loading' | 'Admin' | 'User' | 'guest'>('loading')
    const location = useLocation()

    useEffect(() => {
        const checkAdmin = async (): Promise<void> => {
            try {
                const response = await api.get('/api/user/profile')
                setStatus(response.data.role === 'Admin' ? 'Admin' : 'User')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setStatus('guest')
                }
            }
        }
        checkAdmin()
    }, [])

    if (status === 'loading') {
        return <p>Loading...</p>
    }

    if (status === 'guest') {
        return <Navigate to='/login' replace state={{ from: location }} />
    }

    if (status === 'User') {
        return <Navigate to='/products' replace />
    }

    return <Outlet />
}