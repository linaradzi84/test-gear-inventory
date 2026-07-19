import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

interface Summary {
  total: number
  available: number
  borrowed: number
  maintenance: number
  overdue: number
}

export default function Dashboard() {
  const [summary, setSummary] = useState<Summary | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadSummary()
  }, [])

  async function loadSummary() {
    setLoading(true)
    const { data: equipment } = await supabase.from('equipment').select('status')
    const today = new Date().toISOString().slice(0, 10)
    const { data: overdueRecords } = await supabase
      .from('borrow_records')
      .select('id')
      .is('returned_at', null)
      .lt('expected_return_at', today)

    const total = equipment?.length ?? 0
    const available = equipment?.filter((e) => e.status === 'available').length ?? 0
    const borrowed = equipment?.filter((e) => e.status === 'borrowed').length ?? 0
    const maintenance = equipment?.filter((e) => e.status === 'maintenance').length ?? 0

    setSummary({ total, available, borrowed, maintenance, overdue: overdueRecords?.length ?? 0 })
    setLoading(false)
  }

  if (loading || !summary) return <div className="p-8 text-gray-500">Loading...</div>

  const cards = [
    { label: 'Total Equipment', value: summary.total, color: 'bg-slate-800' },
    { label: 'Available', value: summary.available, color: 'bg-green-600' },
    { label: 'Borrowed', value: summary.borrowed, color: 'bg-amber-600' },
    { label: 'Maintenance', value: summary.maintenance, color: 'bg-red-600' },
    { label: 'Overdue Returns', value: summary.overdue, color: 'bg-purple-600' },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Dashboard</h1>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((c) => (
          <div key={c.label} className={`${c.color} text-white rounded-lg p-4`}>
            <p className="text-sm opacity-80">{c.label}</p>
            <p className="text-3xl font-bold mt-1">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
