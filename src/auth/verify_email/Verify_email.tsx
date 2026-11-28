import { useEffect, useState } from "react"
import { Link, useNavigate, useLocation } from "react-router-dom"
import { SEO } from "../../component/SEO"
import { api } from "../../api/Axios"
import '../Style/authstyle.css'
import axios from "axios"

export const Verify_email = () => {

  const location = useLocation()

  const email = location.state?.email

  const [code, setCode] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [error, setError] = useState<string>('')
  const [resendSuccess, setResendSuccess] = useState<string>('')
  const [resendError, setResendError] = useState<string>('')
  const [countDown, setCountDown] = useState<number>(0)
  const [isResending, setIsResending] = useState<boolean>(false)

  const today = new Date()
  const navigate = useNavigate()

  useEffect(() => {
    let timer

    if (countDown > 0) {
      timer = setInterval(() => {
        setCountDown((prev) => prev - 1)
      }, 1000)
    }

    return clearInterval(timer)
  }, [countDown])

  const handleVerifyEmail = (e: React.SubmitEvent) => {
    e.preventDefault()

    const fetchVerifyEmailAPI = async (): Promise<void> => {
      try {
        const response = await api.post('/api/user/verify-email', {
          email,
          code
        })

        setSuccess(response.data.message)

        setTimeout(() => {
          navigate('/login')
        }, 1500);
      } catch (error) {
        if (axios.isAxiosError(error)) {
          return setError(error.response?.data?.message || error.message)
        } else {
          return setError('Something went wrong, Please try again.')
        }
      }
    }
    fetchVerifyEmailAPI()
  }

  const handleResendCode = () => {
    const fetchResendCodeAPI = async (): Promise<void> => {
      try {
        setIsResending(true)

        const response = await api.post('/api/user/resend-code')

        setResendSuccess(response.data.message)

        setCountDown(60)

      } catch (error) {
        if (axios.isAxiosError(error)) {
          return setResendError(error.response?.data?.message || error.message)
        } else {
          setResendError('Something went wrong, Please try again.')
        }
      } finally {
        setIsResending(false)
      }
    }
    fetchResendCodeAPI()
  } 

  return (
    <main className="verify_email">
      <SEO title='Verify Email' description='Verify your email address by entering the code sent to your email.' noIndex />
      <section className="verify_email_section_one">
        <h1>E-Commerce Store</h1>
        <p>Email Verification</p>
        <span>Enter the verification code sent to: <p style={{ textAlign: 'center' }}><strong>{email}</strong></p></span>
      </section>
      <form onSubmit={handleVerifyEmail}>
        <label htmlFor="code">Verification Code</label>
        <input
          type="number"
          required
          placeholder="Enter verification code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button>
          Verify Email
        </button>
        <p>{success}</p>
        <p>{error}</p>
      </form>
      <Link to='/register'>
        Back To Register
      </Link>
      <button
        onClick={handleResendCode}
        disabled={countDown > 0 || isResending}
      >
        {countDown > 0 ? `Resend code in ${countDown}` : isResending ? 'sending....' : 'Resend Code'}
      </button>
      <p>{resendSuccess}</p>
      <p>{resendError}</p>
      <footer>
        <p>Copyright &copy; {today.getFullYear()} E-Commerce Store</p>
      </footer>
    </main>
  )
}

