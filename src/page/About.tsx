import { Link } from 'react-router-dom'
import { SEO } from '../component/SEO'
import './style.css'

const reasons = [
    {
        title: 'Quality products',
        text: 'We check every product before we list it, so what you see is what you get.'
    },
    {
        title:'Fair prices',
        text: 'We work directly with suppliers to keep our prices low without cutting quality.'
    },
    {
        title: 'Safe payment',
        text: 'Payments are processed securely by Paystack. We never see or store your card details.'
    },
    {
        title: 'Fast delivery',
        text: 'Orders are packed quickly and delivered to your address across Nigeria.'
    },
]

export const About = () => {
    return (
        <main className="about">
            <SEO title='About us' description='Learn more about Musty Store, your online store for products you can trust. Discover our story, values, and commitment to providing quality products at fair prices with safe payment and fast delivery.' />
            <section className="about_hero">
                <h1>About Us</h1>
                <p>Welcome to Musty Store, your online store for products you can trust.</p>
            </section>
            <section className="about_section">
                <h2>Our story</h2>
                <p>
                    Musty Store started with a simple idea: shopping online should be easy, honest and stress-free. we wanted a place where customer can find good products, pay safely and recieve thier orders without surprises.
                </p>
                <p>
                    Today we searve customers who want quality items at fair prices, and we are alwats adding new products to our shelves.
                </p>
            </section>
            <section className="about_secton">
                <h2>Why shop with us</h2>
                <article className="reason_grid">
                    {reasons.map((reason) => (
                        <div className="reason_card" key={reason.title}>
                            <h3>{reason.title}</h3>
                            <p>{reason.text}</p>
                        </div>
                    ))}
                </article>
            </section>
            <section className="about_ctaa">
                <h2>Ready to start shopping?</h2>
                <article className="about_action">
                    <Link to='/product' className='hero_btn'>Browse products</Link>
                    <Link to='/contact' className='about_link'>Contact us</Link>
                </article>
            </section>
        </main>
    )
}