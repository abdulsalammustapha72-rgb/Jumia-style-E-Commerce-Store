import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { SEO } from "../../component/SEO";
import { api } from "../../api/Axios";
import { FiEye, FiEyeOff } from "react-icons/fi";
import axios from "axios";
import '../Style/authstyle.css'

export const Register = () => {
    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)

    const today: Date = new Date()
    const navigate = useNavigate()

    const handleRegister = (e: React.SubmitEvent) => {
        e.preventDefault()

        const fetchRegisterAPI = async (): Promise<void> => {
            try {
                const response = await api.post('/api/user/register', {
                    name,
                    email,
                    password
                })

                setSuccess(response.data.message)

                setTimeout(() => {
                    navigate('/verify-email', {
                        state: { email }
                    })
                }, 1500)
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong, Please try again.')
                }
            }
        }
        fetchRegisterAPI()
    }
  return (
      <main className="register_main">
          <SEO title='Register' description='Create an account to access your profile, orders, and wishlist.' noIndex />
          <section className="section_one">
              <h1>E-Commerce Store</h1>
              <div>
                  <p>Create Account</p>
                  <span>Register to get started.</span>
              </div>
          </section>
          <form onSubmit={handleRegister}>
              <label htmlFor="name">Full Name</label>
              <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
              />
              <label htmlFor="email">Email</label>
              <input
                  type="email"
                  required
                  placeholder="JohnDoe@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
              />
              <label htmlFor="password">Password</label>
              <article className="password_container">
                <input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="Enter Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                <button
                    type="button"
                    className="password_toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </article>
              <button
                  type="submit"
              >
                  Register
              </button>
              <p>{success}</p>
              <p>{error}</p>
          </form>
          <section className="section_two">
              <p>Already have an account?</p>
              <Link to='/login'>
                  Login
              </Link>
          </section>
            <footer>
                <p>Copyright &copy; { today.getFullYear() } E-Commerce Store</p>
            </footer>
    </main>
  )
}

