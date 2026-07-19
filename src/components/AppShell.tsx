import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Boxes, PlusCircle, LogOut, Radio } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/equipment', label: 'Equipment', icon: Boxes, end: false },
  { to: '/equipment/new', label: 'Add Equipment', icon: PlusCircle, end: false },
]

// Shared layout for every authenticated page: a fixed sidebar on desktop,
// collapsing to a top bar + bottom tab bar on mobile so the same routes
// feel native to a phone -- this is the layout we'll carry over if the
// app gets wrapped as a PWA/mobile shell later.
export default function AppShell() {
  const { session, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await signOut()
    navigate('/login')
  }

  if (!session) return null

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="hidden md:flex md:w-60 md:flex-col md:fixed md:inset-y-0 bg-slate-900 text-slate-200 z-40">
        <div className="flex items-center gap-2 px-5 h-16 border-b border-slate-800">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center">
            <Radio className="w-4 h-4 text-sky-400" />
          </div>
          <span className="font-semibold text-white text-sm leading-tight">Test Gear Inventory</span>
        </div>
        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive ? 'bg-sky-500/10 text-sky-400' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-slate-800">
          <p className="px-3 text-xs text-slate-500 truncate mb-2">{session.user.email}</p>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-md text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </button>
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="md:hidden flex items-center justify-between h-14 px-4 bg-slate-900 text-white sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <Radio className="w-5 h-5 text-sky-400" />
            <span className="font-semibold text-sm">Test Gear Inventory</span>
          </div>
          <button onClick={handleLogout} aria-label="Log out" className="p-1">
            <LogOut className="w-5 h-5" />
          </button>
        </header>

        <main className="pb-20 md:pb-8">
          <Outlet />
        </main>

        <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 flex items-stretch z-30">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center justify-center gap-1 py-2 text-xs font-medium ${
                  isActive ? 'text-sky-600' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}
