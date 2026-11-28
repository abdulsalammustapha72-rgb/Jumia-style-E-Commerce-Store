import { Link } from 'react-router-dom'
import { SEO } from '../component/SEO'
import './style.css'

export const Home = () => {
    return (
        <>
        <main className="home">
            <SEO title='All products' description='Welcome to our E-Commerce Store, where you can find a wide range of products at great prices. Shop now and enjoy fast delivery to your door.' />
            <section className="hero">
                <h1>Welcome</h1>
                <p>Quality products, great prices, delivered to your door.</p>
                <Link to='/product' className='hero_btn'>Browse products</Link>
            </section>
            <section className="home_links">
                <Link to='/product' className='home_card'>
                    <h3>Shop</h3>
                    <p>See everthing we sell.</p>
                </Link>
                <Link to='/faq' className='home_card'>
                    <h3>FAQ</h3>
                    <p>Answer to common question.</p>
                </Link>
                <Link to='/contact' className='home_card'>
                    <h3>Contact Us</h3>
                    <p>Need help? Send us a message.</p>
                </Link>
            </section>
            </main>
        </>
    )
}