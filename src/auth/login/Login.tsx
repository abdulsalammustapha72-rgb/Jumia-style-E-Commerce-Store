import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { SEO } from "../../component/SEO"
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { api } from "../../api/Axios"
import '../Style/authstyle.css'
import axios from "axios"

export const Login = () => {

    const [email, setEmail] = useState<string>('')
    const [password, setPassword] = useState<string>('')
    const [rememberMe, setRememberMe] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')
    const [showPassword, setShowPassword] = useState<boolean>(false)

    const today: Date = new Date()
    const navigate = useNavigate()

    const handleLogin = (e: React.SubmitEvent) => {
        e.preventDefault()

        const fetchLoginAPI = async (): Promise<void> => {
            try {
                const response = await api.post('/api/user/login', {
                    email,
                    password,
                    rememberMe
                })

                const { accessToken, user } = response.data
                
                localStorage.removeItem('token')
                localStorage.removeItem('token')

                if (rememberMe) {
                    localStorage.setItem('token', accessToken)
                } else {
                    sessionStorage.setItem('token', accessToken)
                }
                localStorage.setItem('role', user.role)

                setSuccess(response.data.message)

                const destination = user.role === 'Admin' ? '/admin/dashboard' : '/'

                setTimeout(() => {
                    navigate(destination, { replace: true })
                }, 1000)
            } catch (error) {
                console.log(error)
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message )
                } else {
                    return setError('Something went wrong, Please try again.')
                }
            }
        }
        fetchLoginAPI()
    }

  return (
      <main className="login_main">
          <SEO title='Login' description='Login to your account to access your profile, orders, and wishlist.' noIndex />
          <section className="login_section_one">
              <article>
                  <h1>E-Commerce Store</h1>
                  <div>
                      <p>Welcome Back</p>
                      <p>Login to continue to your account.</p>
                  </div>
              </article>
          </section>
          <form onSubmit={handleLogin}>
              <label htmlFor="email">Email</label>
              <input
                  id='email'
                  type="email"
                  required
                  placeholder="JohnDoe@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
              />
              <label htmlFor="password">Password</label>
              <article className="password_container">
                <input
                    id="password"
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
              <label>
                <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  Remember Me
              </label>
              <button>
                  Login
              </button>
              <p>{success}</p>
              <p>{error}</p>
          </form>
          <section className="login_section_two">
              <p>Don't have an account? <Link to='/register'>register</Link></p>
              <Link to='/forgot-password'>
                  forgot password
              </Link> 
          </section>
          <footer>
              <p>Copyright &copy; { today.getFullYear() } E-Commerce Store</p>
          </footer>
    </main>
  )
}

