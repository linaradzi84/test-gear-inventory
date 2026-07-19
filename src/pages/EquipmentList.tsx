import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Equipment } from '../types'
import StatusBadge from '../components/StatusBadge'
import BorrowModal from '../components/BorrowModal'

interface OpenBorrow {
  borrower_name: string
  borrowed_at: string
}

export default function EquipmentList() {
  const [items, setItems] = useState<Equipment[]>([])
  const [openBorrows, setOpenBorrows] = useState<Record<string, OpenBorrow>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [activeEquipment, setActiveEquipment] = useState<Equipment | null>(null)

  useEffect(() => {
    loadEquipment()
  }, [])

  async function loadEquipment() {
    setLoading(true)

    const { data: equipment } = await supabase.from('equipment').select('*').order('created_at', { ascending: false })

    const { data: borrows } = await supabase
      .from('borrow_records')
      .select('equipment_id, borrower_name, borrowed_at')
      .is('returned_at', null)

    const borrowMap: Record<string, OpenBorrow> = {}
    for (const record of borrows ?? []) {
      borrowMap[record.equipment_id] = { borrower_name: record.borrower_name, borrowed_at: record.borrowed_at }
    }

    setItems(equipment ?? [])
    setOpenBorrows(borrowMap)
    setLoading(false)
  }

  async function handleDelete(item: Equipment) {
    if (!confirm(`Delete ${item.name} (${item.asset_tag})? This also removes its borrow history.`)) return
    const { error } = await supabase.from('equipment').delete().eq('id', item.id)
    if (error) {
      alert(error.message)
      return
    }
    loadEquipment()
  }

  const filtered = items.filter((item) =>
    [item.name, item.asset_tag, item.category, item.model ?? '', item.serial_number ?? '']
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold">Equipment</h1>
        <input
          placeholder="Search by name, tag, category, model..."
          className="border rounded px-3 py-2 text-sm w-72"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-lg shadow-sm">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Model</th>
                <th className="px-4 py-3">Serial</th>
                <th className="px-4 py-3">Calibration Due</th>
                <th className="px-4 py-3">Assigned To</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Borrowed By</th>
                <th className="px-4 py-3">Borrowed Date</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filtered.map((item) => {
                const openBorrow = openBorrows[item.id]
                return (
                  <tr key={item.id} className="border-t">
                    <td className="px-4 py-3 font-medium">{item.asset_tag}</td>
                    <td className="px-4 py-3">{item.category}</td>
                    <td className="px-4 py-3">{item.model ?? '-'}</td>
                    <td className="px-4 py-3">{item.serial_number ?? '-'}</td>
                    <td className="px-4 py-3">{item.calibration_due ?? '-'}</td>
                    <td className="px-4 py-3">{item.assigned_to ?? '-'}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3">{openBorrow?.borrower_name ?? '-'}</td>
                    <td className="px-4 py-3">
                      {openBorrow ? new Date(openBorrow.borrowed_at).toLocaleDateString() : '-'}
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
                        <button onClick={() => handleDelete(item)} className="text-red-600 hover:underline">
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="px-4 py-6 text-center text-gray-400">
                    No equipment found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
