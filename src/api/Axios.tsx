import axios from 'axios'

export const api = axios.create({
    baseURL: 'https://jumia-style-e-commerce-store.onrender.com',
    withCredentials: true
})

api.interceptors.request.use(config => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    return config
})