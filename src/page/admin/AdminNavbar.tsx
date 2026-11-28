import { NavLink } from "react-router-dom"
import './Styles/AdminStyles.css'

const links = [
    { to: '/admin/dashboard', label: 'Dashboard', end: true },
    { to: '/admin/orders', label: 'Orders' },
    { to: '/admin/payments', label: 'Payments' },
    { to: '/admin/product', label: 'Products' },
    { to: '/admin/users', label: 'Users' },
    { to: '/admin/reviews', label: 'Reviews' },
    { to: '/admin/enquiry', label: 'Enquiries' }
]

export const AdminNavbar = () => {
    return (
        <nav className="admin_nav">
            <strong>Admin</strong>
            {links.map((link) => (
                <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.end}
                    className={({ isActive }) => (isActive ? 'active' : '')}
                >
                    {link.label}
                </NavLink>
            ))}
            <NavLink to='/' className='back_link'>Back to shop</NavLink>
        </nav>
    )
}