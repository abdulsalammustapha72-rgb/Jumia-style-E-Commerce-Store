import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { SEO } from "../../component/SEO"
import { api } from "../../api/Axios"
import axios from "axios"
import '../Style/authstyle.css'

export const Forgot_password = () => {

  const [email, setEmail] = useState<string>('')
  const [success, setSuccess] = useState<string>('')
  const [error, setError] = useState<string>('')

  const today = new Date()
  const navigate = useNavigate()

  const handleForgotPassword = (e: React.SubmitEvent) => {
    e.preventDefault()

    const fetchForgotPasswordAPI = async (): Promise<void> => {
      try {
        const response = await api.post('/api/user/forgot-password', {
          email
        })

        setSuccess(response.data.message)

        sessionStorage.setItem('reset_email', email)

        setTimeout(() => {
          navigate('/reset-password')
        }, 1500)

      } catch (error) {
        if (axios.isAxiosError(error)) {
          return setError(error.response?.data?.message || error.message)
        } else {
          return setError('Something went wrong, Please try again.')
        }
      }
    }
    fetchForgotPasswordAPI()
  }

  return (
    <main className="forgot_password_main">
      <SEO title='Forgot Password' description='Forgot your password? Enter your email to receive a reset code and instructions to reset your password.' noIndex />
      <section className='forgot_password_section_one'>
        <h1>E-Commerce Store</h1>
        <div>
          <h2>Forgot Password?</h2>
          <p>Enter your email and we will send you a reset code.</p>
        </div>
      </section>
      <form onSubmit={handleForgotPassword}>
        <label htmlFor="email">Email</label>
        <input
          id='email'
          type="email"
          required
          placeholder="JohnDoe@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button>
          Send Reset Code
        </button>
        <p>{success}</p>
        <p>{error}</p>
      </form>
      <Link to='/login'>
        Back To Login
      </Link>
      <footer>
        <p>Copyright &copy; { today.getFullYear() } E-Commerce Store</p>
      </footer>
    </main>
  )
}




