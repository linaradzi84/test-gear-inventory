import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Equipment } from '../types'
import StatusBadge from '../components/StatusBadge'
import BorrowModal from '../components/BorrowModal'

export default function EquipmentList() {
  const [items, setItems] = useState<Equipment[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeEquipment, setActiveEquipment] = useState<Equipment | null>(null)

  useEffect(() => {
    loadEquipment()
  }, [])

  async function loadEquipment() {
    setLoading(true)
    const { data } = await supabase.from('equipment').select('*').order('created_at', { ascending: false })
    setItems(data ?? [])
    setLoading(false)
  }

  const filtered = items.filter((item) =>
    [item.name, item.asset_tag, item.category, item.serial_number ?? '']
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Equipment</h1>
        <input
          placeholder="Search by name, tag, category..."
          className="border rounded px-3 py-2 text-sm w-72"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <table className="w-full bg-white rounded-lg shadow-sm overflow-hidden">
          <thead className="bg-slate-100 text-left text-sm text-gray-600">
            <tr>
              <th className="px-4 py-3">Asset Tag</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {filtered.map((item) => (
              <tr key={item.id} className="border-t">
                <td className="px-4 py-3">{item.asset_tag}</td>
                <td className="px-4 py-3">{item.name}</td>
                <td className="px-4 py-3">{item.category}</td>
                <td className="px-4 py-3">{item.location ?? '-'}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={item.status} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <Link to={`/equipment/${item.id}/edit`} className="text-slate-700 hover:underline">
                      Edit
                    </Link>
                    {item.status !== 'maintenance' && (
                      <button onClick={() => setActiveEquipment(item)} className="text-slate-700 hover:underline">
                        {item.status === 'available' ? 'Borrow' : 'Return'}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-gray-400">
                  No equipment found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {activeEquipment && (
        <BorrowModal
          equipment={activeEquipment}
          onClose={() => setActiveEquipment(null)}
          onSuccess={() => {
            setActiveEquipment(null)
            loadEquipment()
          }}
        />
      )}
    </div>
  )
}
