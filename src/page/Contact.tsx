import { useState } from "react"
import { SEO } from "../component/SEO"
import axios from "axios"
import { api } from "../api/Axios"
import { FaEnvelope, FaPhone } from "react-icons/fa"
import './style.css'

export const Contact = () => {
    const [name, setName] = useState<string>('')
    const [email, setEmail] = useState<string>('')
    const [message, setMessage] = useState<string>('')
    const [sending, isSending] = useState<boolean>(false)
    const [success, setSuccess] = useState<string>('')
    const [error, setError] = useState<string>('')
    
    const handleEnquiry = (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
        e.preventDefault()
        setSuccess('')
        setError('')
        isSending(true)

        const fetchEnquiryAPI = async (): Promise<void> => {
            try {
                const response = await api.post('/api/enquiry', {
                    name,
                    email,
                    message
                })
                setSuccess(response.data.message)
                setName('')
                setEmail('')
                setMessage('')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong, Please try again')
                }
            }
        }
        fetchEnquiryAPI()
    }

    return (
        <main className="contact">
            <SEO title='Contact us' description='Have questions? We would love to hear from you. Send us a message and we will respond as soon as possible.' />
            <article>
                <p><FaEnvelope /> Get in Touch</p>
            </article>
            <section>
                <h2>Contact Us</h2>
                <p>Have questions? We would love to hear from you.
                    <br />
                    Send us a message and we will respond as soon as possible
                </p>
            </section>
            <section>
                <article>
                    <div><FaEnvelope /></div>
                    <h1>Email us</h1>
                    <p>abdulsalammustapha538@gmail.com</p>
                </article>
                <article>
                    <div><FaPhone /></div>
                    <h1>Call or whatsapp</h1>
                    <p>07015522255</p>
                </article>
            </section>
            <form onSubmit={handleEnquiry}>
                <h3>Send us a message</h3>
                <label htmlFor="name">Full Name</label>
                <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <input
                    type="email"
                    placeholder="your@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Type your message here.."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                />
                <button
                    type="submit"
                    className="contact_btn"
                    disabled={sending}
                >
                    {sending ? 'Sending...' : 'Send Message'}
                </button>
                {success && <p className="success">{success}</p>}
                {error && <p className="error">{error}</p>}
            </form>
        </main>
    )
}