import { useState, useEffect } from "react"
import axios from "axios"
import { api } from '../../api/Axios'
import './Styles/AdminStyles.css'

type UserType = {
    _id: string,
    name: string,
    email: string,
    role: string,
    createdAt: string
}

export const Users = () => {
    const [users, setUsers] = useState<UserType[]>([])
    const [totalUsers, setTotalUsers] = useState<number>(0)
    const [totalPage, setTotalPage] = useState<number>(1)
    const [searchInput, setSearchInput] = useState<string>('')
    const [search, setSearch] = useState<string>('')
    const [page, setPage] = useState<number>(1)
    const [loading, setLoading] = useState<boolean>(true)
    const [error, setError] = useState<string>('')

    useEffect(() => {
        const fetchUsersAPI = async (): Promise<void> => {
            try {
                const response = await api.get('/api/user/admin/all', {
                    params: {
                        search: search || undefined,
                        page,
                        limit: 10
                    }
                })
                setUsers(response.data.users || [])
                setTotalUsers(response.data.pagination.totalUsers)
                setTotalPage(response.data.pagination.totalPage)
                setError('')
            } catch (error) {
                if (axios.isAxiosError(error)) {
                    return setError(error.response?.data?.message || error.message)
                } else {
                    return setError('Something went wrong.')
                }
            } finally {
                setLoading(false)
            }
        }
        fetchUsersAPI()
    }, [search, page])

    const handleSearch = (e: React.SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
        e.preventDefault()
        setSearch(searchInput.trim())
        setPage(1)
    }

    return (
        <main className="admin_page">
            <h1>Users ({totalUsers})</h1>
            <form onSubmit={handleSearch} className="filter_bar">
                <input
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search by name or email"
                />
                <button type="submit">
                    Search
                </button>
            </form>
            
            {loading && <p>Loading users...</p>}
            {error && <p className="error">{error}</p>}
            {!loading && !error && users.length === 0 && <p>No users found.</p>}

            {users.length > 0 && (
                <section className="table_wrap">
                    <table className="admin_table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Joined</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user._id}>
                                    <td>{user.name}</td>
                                    <td>{user.email}</td>
                                    <td>{user.role}</td>
                                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            )}
            {totalPage > 1 && (
                <article className="pagination">
                    <button onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
                    <span>Page {page} of {totalPage}</span>
                    <button onClick={() => setPage(page + 1)} disabled={page >= totalPage}>Next</button>
                </article>
            )}
        </main>
    )
}