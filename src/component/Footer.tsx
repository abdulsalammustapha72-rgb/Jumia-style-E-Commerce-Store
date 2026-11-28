import { FiInstagram, FiFacebook, FiX, FiShield, FiTruck } from "react-icons/fi"
import { Link } from "react-router-dom"
import './Styles/ComponentStyles.css'

export const Footer = () => {
    const today = new Date()
  return (
      <footer className="site_footer">
          <section>
              <h1>E-Commerce Store</h1>
              <p>Quality products. Simple shopping, A better everyday experience.</p>
              <div>
                  <a href="https://www.instagram.com/abdul_salammustaphadev?cplk=MTl0dDlxams5YnJjwdA==" target="_blank" rel="noopener noreferrer">
                      <FiInstagram />
                  </a>
                  <a href="https://www.facebook.com/profile.php?id=61593743655078" target="_blank" rel="noopener noreferrer">
                      <FiFacebook />
                  </a>
                  <a href="https://x.com/Abdulsalamirdx" target="_blank" rel="noopener noreferrer">
                      <FiX />
                  </a>
              </div>
          </section>
          <section>
              <article>
                  <h2>SHOP</h2>
                  <p><Link to='/product'>All Products</Link></p>
                  <p><Link to='#'>New Arrivals</Link></p>
                  <p><Link to='#'>Special Offers</Link></p>
              </article>
              <article>
                  <h2>MY ACCOUNT</h2>
                  <p><Link to='/profile'>My Profile</Link></p>
                  <p><Link to='/order'>My Orders</Link></p>
                  <p><Link to='/wishlist'>My Wishlist</Link></p>
              </article>
              <article>
                  <h2>CUSTOMER SERVICES</h2>
                  <p><Link to='/contact'>Contact Us</Link></p>
                  <p><Link to='/FAQ'>FAQ</Link></p>
                  <p><Link to='/#'>Shipping & Delivery</Link></p>
                  <p><Link to='/#'>Returns & Refunds</Link></p>
              </article>
              <article>
                  <h2>LEGAL</h2>
                  <p><Link to='/privacy-policy'>Privacy Policy</Link></p>
                  <p><Link to='/terms-of-service'>Terms & Conditions</Link></p>
              </article>
          </section>
          <section>
              <p>&copy; {today.getFullYear()} E-Commerce Store. All rights reserved.</p>
              <div>
                  <p><FiShield /> Secure Payment</p>
                  <p><FiTruck /> Reliable delivery</p>
              </div>
          </section>
    </footer>
  )
}
