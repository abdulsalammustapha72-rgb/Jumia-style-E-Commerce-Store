import { Link } from 'react-router-dom'
import { FiShoppingBag, FiHome, FiShoppingCart, FiUser, FiHeart, FiBox } from 'react-icons/fi'
import './Styles/ComponentStyles.css'

export const Navbar = () => {

  return (
    <nav className='site_nav'>
          <h1>E-Commerce Store</h1>
          <ul>
              <div>
                  <span><FiHome /></span>
                  <li><Link to='/'>Home</Link></li>
              </div>
              <div>
                  <span><FiShoppingBag /></span>
                  <li><Link to='/product'>Products</Link></li>
              </div>
              <div>
                  <span><FiShoppingCart /></span>
                  <li><Link to='/cart'>Cart</Link></li>
              </div>
              <div>
                  <span><FiBox /></span>
                  <li><Link to='/order'>Order</Link></li>
              </div>
              <div>
                  <span><FiHeart /></span>
                  <li><Link to='/wishlist'>Wishlist</Link></li>
              </div>
              <div>
                  <span><FiUser /></span>
                  <li><Link to='/profile'>Profile</Link></li>
              </div>
          </ul>
    </nav>
  )
}


