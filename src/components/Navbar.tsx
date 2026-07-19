import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { signOut, session } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  if (!session) return null

  return (
    <nav className="bg-slate-800 text-white px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <span className="font-semibold">Test Gear Inventory</span>
        <Link to="/" className="text-sm hover:underline">
          Dashboard
        </Link>
        <Link to="/equipment" className="text-sm hover:underline">
          Equipment
        </Link>
        <Link to="/equipment/new" className="text-sm hover:underline">
          Add Equipment
        </Link>
      </div>
      <button onClick={handleLogout} className="text-sm bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded">
        Log out
      </button>
    </nav>
  )
}
