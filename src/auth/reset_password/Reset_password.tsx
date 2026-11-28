import { useState, useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { SEO } from "../../component/SEO"
import { FiEye, FiEyeOff} from 'react-icons/fi'
import { api } from "../../api/Axios"
import axios from "axios"
import '../Style/authstyle.css'

export const Reset_password = () => {

  const [email, setEmail] = useState<string>(sessionStorage.getItem('reset_email') || '')
  const [code, setCode] = useState<string>('')
  const [newPassword, setNewPassword] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [resetSuccess, setResetSuccess] = useState<string>('')
  const [resetError, setResetError] = useState<string>('')
  const [isResending, setIsResending] = useState<boolean>(false)
  const [countDown, setCountDown] = useState<number>(0)
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const today = new Date()
  const navigate = useNavigate() 

  useEffect(() => {

    if (countDown > 0) {
      const timer = setInterval(() => {
        setCountDown((prev) => prev - 1)
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [countDown])

  const handleResetPassword = (e: React.SubmitEvent) => {
    e.preventDefault()

    const fetchResetPasswordAPI = async (): Promise<void> => {
      try {
        const response = await api.post('/api/user/reset-password', {
          email,
          code,
          newPassword
        })

        setSuccess(response.data.message)

        setTimeout(() => {
          navigate('/login')
        }, 1500)

      } catch (error) {
        if (axios.isAxiosError(error)) {
          return setError(error.response?.data?.message || error.message)
        } else {
          return setError('Something went wrong, Please try again.')
        }
      }
    }
    fetchResetPasswordAPI()
  }

  const handleResendResetCode = () => {
    const fetchResendResetPasswordAPI = async (): Promise<void> => {
      try {
        
        setResetError('')
        setResetSuccess('')

        setIsResending(true)

        const response = await api.post('/api/user/resend-reset-password', {
          email
        })

        setResetSuccess(response.data.message)

        setCountDown(60)

      } catch (error) {
        if (axios.isAxiosError(error)) {
          return setResetError(error.response?.data?.message || error.message)
        } else {
          return setResetError('Something went wrong, Please try again')
        }
      } finally {
        setIsResending(false)
      }
    }
    fetchResendResetPasswordAPI()
  }

  return (
    <main className="reset_password_main">
      <SEO title='Reset Password' description='Reset your password by entering the code sent to your email and creating a new password.' noIndex />
      <section className="reset_password_section_one">
        <h1>E-Commerce Store</h1>
        <p>Reset Password</p>
        <span>Enter the code sent to your email and create a new password</span>
      </section>
      <form onSubmit={handleResetPassword}>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          required
          placeholder="JohnDoe@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <label htmlFor="code">Reset Code</label>
        <input
          type="text"
          placeholder="Enter verification code"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <label htmlFor="password">Password</label>
        <article className="password_container">
          <input
              id='password'
              type={showPassword ? "text" : "password"}
              required
              placeholder="Enter Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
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
        <button>
          Reset Password
        </button>
        <p>{success}</p>
        <p>{error}</p>
      </form>
      <button
        onClick={handleResendResetCode}
        disabled={ countDown > 0 || isResending} 
      >
        { countDown > 0 ? `Resend Code in ${countDown}` : isResending ? 'sending....' : 'Resend Code'}
      </button>
      <p>{resetSuccess}</p>
      <p>{resetError}</p>
      <section className="reset_password_section_two">
        <Link to='/login'>
          Back To Login
        </Link>
      </section>
      <footer>
       <p>Copyright &copy; { today.getFullYear() } E-Commerce Store</p>
      </footer>
    </main>
  )
}
