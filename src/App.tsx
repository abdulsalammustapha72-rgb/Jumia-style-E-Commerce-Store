import { Route, Routes, useLocation } from "react-router-dom"
import { AdminNavbar } from "./page/admin/AdminNavbar"
import { Navbar } from "./component/Navbar"
import { Footer } from "./component/Footer"
import { Register } from "./auth/register/Register"
import { Login } from './auth/login/Login'
import { Verify_email } from "./auth/verify_email/Verify_email"
import { Forgot_password } from "./auth/forgot-password/Forgot_password"
import { Reset_password } from "./auth/reset_password/Reset_password"
import { Products } from "./page/Products"
import { ProductDetails } from "./page/ProductDetails"
import { Cart } from "./page/Cart"
import { Checkout } from "./page/Checkout"
import { Order } from "./page/orders/Order"
import { OrderDetails } from "./page/orders/OrderDetails"
import { Payment } from "./page/Payment"
import { PaymentVerify } from "./page/PaymentVerify"
import { ProfilePage } from "./page/ProfilePage"
import { Contact } from "./page/Contact"
import { Wishlist } from "./page/Wishlist"
import { ProtectedRoute } from "./page/routes/ProtectedRoute"
import { Home } from "./page/Home"
import { FAQ } from "./page/FAQ"
import { AdminRoutes } from "./page/routes/AdminRoutes"
import { AdminProducts } from "./page/admin/AdminProducts"
import { Dashboard } from "./page/admin/Dashboard"
import { Enquiry } from "./page/admin/Enquiry"
import { Orders } from "./page/admin/Orders"
import { Payments } from "./page/admin/Payments"
import { Reviews } from "./page/admin/Reviews"
import { Users } from "./page/admin/Users"
const noNavbar = ['/login', '/register', '/verify_email', '/forgot_password', '/reset_password']
const noFooterStartsWith = ['/checkout', '/payment']

function App() {
  const { pathname } = useLocation()

  const isAdmin = pathname.startsWith('/admin')
  const isAuth = noNavbar.includes(pathname)
  const showNavbar = !isAdmin && !isAuth
  const showFooter = showNavbar && !noFooterStartsWith.some((path) => pathname.startsWith(path))

  return (
    <>
      {isAdmin && <AdminNavbar />}
      {showNavbar && <Navbar />}
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<Verify_email />} />
        <Route path='/forgot-password' element={<Forgot_password />} />
        <Route path="/reset-password" element={<Reset_password />} />
        <Route path='/product' element={<Products />} />
        <Route path='/product/:id' element={<ProductDetails />} />
        <Route path='/FAQ' element={<FAQ />} />
        <Route path='/contact' element={<Contact />} />
        <Route path='/' element={<Home />} />
        <Route element={<ProtectedRoute />}>
          <Route path='/cart' element={<Cart />} />
          <Route path='/checkout' element={<Checkout />} />
          <Route path="/order" element={<Order />} />
          <Route path='/order/:id' element={<OrderDetails />} />
          <Route path="/payment/:id" element={<Payment />} />
          <Route path='/payment/verify' element={<PaymentVerify />} />
          <Route path='/profile' element={<ProfilePage />} />
          <Route path='/wishlist' element={<Wishlist />} />
        </Route>
        <Route element={<AdminRoutes />}>
          <Route path="/admin/product" element={<AdminProducts />} />
          <Route path='/admin/dashboard' element={<Dashboard />} />
          <Route path='/admin/enquiry' element={<Enquiry />} />
          <Route path='/admin/orders' element={<Orders />} />
          <Route path='/admin/payments' element={<Payments />} />
          <Route path='/admin/reviews' element={<Reviews />} />
          <Route path='/admin/users' element={<Users />} />
        </Route>
      </Routes>
      {showFooter && <Footer />}
    </>
  )
}

export default App
