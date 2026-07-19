import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Boxes, CheckCircle2, ArrowLeftRight, Wrench, AlertTriangle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { formatDate } from '../lib/calibration'
import CalibrationBadge from '../components/CalibrationBadge'

interface Summary {
  total: number
  available: number
  borrowed: number
  maintenance: number
  overdueReturns: number
}

interface CalibrationAlertItem {
  id: string
  asset_tag: string
  model: string | null
  assigned_to: string | null
  calibration_due: string
}

interface BorrowedItem {
  id: string
  borrower_name: string
  borrowed_at: string
  equipment: { model: string | null; asset_tag: string; assigned_to: string | null } | null
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [alerts, setAlerts] = useState<CalibrationAlertItem[]>([])
  const [borrowedItems, setBorrowedItems] = useState<BorrowedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadDashboard()
  }, [])

  async function loadDashboard() {
    setLoading(true)
    setError(null)

    const { data: equipment, error: equipmentError } = await supabase
      .from('equipment')
      .select('id, asset_tag, model, assigned_to, status, calibration_due')

    if (equipmentError) {
      setError(equipmentError.message)
      setLoading(false)
      return
    }

    const today = new Date().toISOString().slice(0, 10)
    const in30Days = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)

    const { data: overdueReturns } = await supabase
      .from('borrow_records')
      .select('id')
      .is('returned_at', null)
      .lt('expected_return_at', today)

    const { data: borrows } = await supabase
      .from('borrow_records')
      .select('id, borrower_name, borrowed_at, equipment(model, asset_tag, assigned_to)')
      .is('returned_at', null)
      .order('borrowed_at', { ascending: false })
      .limit(5)

    const total = equipment?.length ?? 0
    const available = equipment?.filter((e) => e.status === 'available').length ?? 0
    const borrowed = equipment?.filter((e) => e.status === 'borrowed').length ?? 0
    const maintenance = equipment?.filter((e) => e.status === 'maintenance').length ?? 0

    const calibrationAlerts: CalibrationAlertItem[] = (equipment ?? [])
      .filter((e) => !!e.calibration_due && e.calibration_due <= in30Days)
      .sort((a, b) => (a.calibration_due! < b.calibration_due! ? -1 : 1))
      .slice(0, 5)
      .map((e) => ({
        id: e.id,
        asset_tag: e.asset_tag,
        model: e.model,
        assigned_to: e.assigned_to,
        calibration_due: e.calibration_due!,
      }))

    setSummary({
      total,
      available,
      borrowed,
      maintenance,
      overdueReturns: overdueReturns?.length ?? 0,
    })
    setAlerts(calibrationAlerts)
    setBorrowedItems((borrows as unknown as BorrowedItem[]) ?? [])
    setLoading(false)
  }

  if (loading) return <div className="p-8 text-slate-500">Loading...</div>
  if (error) return <div className="p-8 text-red-600">Failed to load dashboard: {error}</div>
  if (!summary) return null

  const cards = [
    { label: 'Total Equipment', value: summary.total, icon: Boxes, accent: 'text-slate-700 bg-slate-100' },
    { label: 'Available', value: summary.available, icon: CheckCircle2, accent: 'text-green-700 bg-green-100' },
    { label: 'Borrowed', value: summary.borrowed, icon: ArrowLeftRight, accent: 'text-amber-700 bg-amber-100' },
    { label: 'Maintenance', value: summary.maintenance, icon: Wrench, accent: 'text-red-700 bg-red-100' },
    {
      label: 'Overdue Returns',
      value: summary.overdueReturns,
      icon: AlertTriangle,
      accent: 'text-purple-700 bg-purple-100',
    },
  ]

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Overview of your test gear inventory</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.label} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-3 ${c.accent}`}>
              <c.icon className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-500">{c.label}</p>
            <p className="text-2xl font-bold text-slate-900 mt-0.5">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <h2 className="font-semibold text-slate-900 text-sm">Calibration Alerts</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {alerts.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400">No upcoming or overdue calibrations.</p>
            )}
            {alerts.map((item) => (
              <Link
                key={item.id}
                to={`/equipment/${item.id}/edit`}
                className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 text-sm"
              >
                <div>
                  <p className="font-medium text-slate-800">{item.model ?? item.asset_tag}</p>
                  <p className="text-xs text-slate-400">{item.asset_tag}</p>
                  {item.assigned_to && <p className="text-xs text-slate-400">Equipment Owner: {item.assigned_to}</p>}
                </div>
                <CalibrationBadge date={item.calibration_due} />
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-amber-600" />
            <h2 className="font-semibold text-slate-900 text-sm">Currently Borrowed</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {borrowedItems.length === 0 && (
              <p className="px-5 py-6 text-sm text-slate-400">No equipment currently checked out.</p>
            )}
            {borrowedItems.map((record) => (
              <div key={record.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <div>
                  <p className="font-medium text-slate-800">
                    {record.equipment?.model ?? record.equipment?.asset_tag ?? 'Unknown item'}
                  </p>
                  <p className="text-xs text-slate-400">
                    {record.equipment?.asset_tag} &middot; {record.borrower_name}
                  </p>
                  {record.equipment?.assigned_to && (
                    <p className="text-xs text-slate-400">Equipment Owner: {record.equipment.assigned_to}</p>
                  )}
                </div>
                <span className="text-xs text-slate-500">{formatDate(record.borrowed_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
