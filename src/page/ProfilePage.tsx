import { useState, useEffect, type SyntheticEvent } from "react"
import { Link, useNavigate } from 'react-router-dom'
import { SEO } from '../component/SEO'
import axios from 'axios'
import { api } from "../api/Axios"
import { FiEye, FiEyeOff } from 'react-icons/fi'
import './style.css'

type Profile = {
    name: string,
    email: string
}

export const ProfilePage = () => {
    const navigate = useNavigate()

    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState<boolean>(true)
    const [profileError, setProfileError] = useState<string>('')
    const [currentPassword, setCurrentPassword] = useState<string>('')
    const [newPassword, setNewPassword] = useState<string>('')
    const [confirmNewPassword, setConfirmNewPassword] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)
    const [saving, setSaving] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchProfileAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/user/profile')
                setProfile(response.data)
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setProfileError(error.response?.data?.message || error.message)
                } else {
                    return setProfileError('Something went wrong.')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchProfileAPI()
    }, [])

    const handleChangePassword = async (e: SyntheticEvent<HTMLFormElement, SubmitEvent>): Promise<void> => {
        e.preventDefault()
        setSuccess('')
        setError('')
        setSaving(true)

        try {
            const response = await api.patch('/api/user/profile/password', {
                currentPassword,
                newPassword,
                confirmNewPassword
            })
            setSuccess(response.data.message)
            setCurrentPassword('')
            setNewPassword('')
            setConfirmNewPassword('')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                return setError(error.response?.data?.message || error.message)
            } else {
                return setError('Something went wrong.')
            }
        } finally {
            setSaving(false)
        }
    }

    const handleLogout = () => {
        const fetchLogoutAPI = async (): Promise<void> => {
            try {
                const response = await api.post('/api/user/logout')
                setSuccess(response.data.message)
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong.')
                }
            } finally {
                localStorage.removeItem('token')
                sessionStorage.removeItem('token')
                setTimeout(() => { navigate('/login') })
            }
        }
        fetchLogoutAPI()
    }

    if (loading) {
        return <p>Loading profile...</p>
    }

    if (profileError || !profile) {
        return (
            <div className="profile">
                <p className="error">
                    {profileError || 'Unable to load user profile'}
                </p>
            </div>
        )
    }

    return (
        <main className="profile">
            <SEO title='My Profile' description='View and edit your profile information.' noIndex />
            <h1>My Profile</h1>
            <section className="profile_card">
                <article className="profile_avatar">
                    {profile.name?.charAt(0).toUpperCase()}
                </article>
                <div>
                    <h2>{profile.name}</h2>
                    <p>{profile.email}</p>
                </div>
                <section className="profile_links">
                    <Link to='/order'>My Orders</Link>
                    <Link to='/wishlist'>Wishlist</Link>
                    <Link to='/cart'>Cart</Link>
                </section>
                <section>
                    <h3>Change Password</h3>
                    <form onSubmit={handleChangePassword} className='password_form'>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder='Current password'
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                        />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder='Enter new password'
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                        />
                        <input
                            type={showPassword ? 'text' : 'password'}
                            placeholder='Confirm new password'
                            value={confirmNewPassword}
                            onChange={(e) => setConfirmNewPassword(e.target.value)}
                        />
                        <button
                            type='button'
                            className="show_password"
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <FiEyeOff /> : <FiEye />}{''}
                            {showPassword ? 'Hide' : 'show'} passwords
                        </button>
                        {success && <p className="success">{success}</p>}
                        {error && <p className="error">{error}</p>}

                        <button
                            type='submit'
                            className='checkout_btn' disabled={saving}
                        >
                            {saving ? 'Saving' : 'Update Password'}
                        </button>
                    </form>
                </section>
            </section>
            <button onClick={handleLogout} type='button'>Logout</button>
        </main>
    )
}