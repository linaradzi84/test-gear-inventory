import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Pencil, Trash2, ArrowRightLeft, PlusCircle } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { Equipment, EquipmentStatus } from '../types'
import StatusBadge from '../components/StatusBadge'
import CalibrationBadge from '../components/CalibrationBadge'
import BorrowModal from '../components/BorrowModal'

interface OpenBorrow {
  borrower_name: string
  borrowed_at: string
}

type StatusFilter = 'all' | EquipmentStatus

export default function EquipmentList() {
  const [items, setItems] = useState<Equipment[]>([])
  const [openBorrows, setOpenBorrows] = useState<Record<string, OpenBorrow>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [categoryFilter, setCategoryFilter] = useState('all')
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
    if (!confirm(`Delete ${item.model ?? item.category} (${item.asset_tag})? This also removes its borrow history.`)) return
    const { error } = await supabase.from('equipment').delete().eq('id', item.id)
    if (error) {
      alert(error.message)
      return
    }
    loadEquipment()
  }

  const categories = useMemo(() => Array.from(new Set(items.map((i) => i.category))).sort(), [items])

  const filtered = items.filter((item) => {
    const matchesSearch = [item.asset_tag, item.category, item.model ?? '', item.serial_number ?? '']
      .join(' ')
      .toLowerCase()
      .includes(search.toLowerCase())
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    return matchesSearch && matchesStatus && matchesCategory
  })

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Equipment</h1>
          <p className="text-sm text-slate-500">
            {filtered.length} of {items.length} items
          </p>
        </div>
        <Link
          to="/equipment/new"
          className="hidden md:inline-flex items-center gap-2 bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-slate-800"
        >
          <PlusCircle className="w-4 h-4" />
          Add Equipment
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            placeholder="Search by tag, category, model, serial..."
            className="w-full border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-sm bg-white"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
        >
          <option value="all">All statuses</option>
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
          <option value="maintenance">Maintenance</option>
        </select>
        <select
          className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500 text-sm">Loading...</p>
      ) : (
        <>
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Model</th>
                    <th className="px-4 py-3">Serial</th>
                    <th className="px-4 py-3">Calibration Due</th>
                    <th className="px-4 py-3">Equipment Owner</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Borrowed By</th>
                    <th className="px-4 py-3">Borrowed Date</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="text-sm divide-y divide-slate-100">
                  {filtered.map((item) => {
                    const openBorrow = openBorrows[item.id]
                    return (
                      <tr key={item.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-medium text-slate-900">{item.asset_tag}</td>
                        <td className="px-4 py-3 text-slate-600">{item.category}</td>
                        <td className="px-4 py-3 text-slate-600">{item.model ?? '-'}</td>
                        <td className="px-4 py-3 text-slate-600">{item.serial_number ?? '-'}</td>
                        <td className="px-4 py-3">
                          <CalibrationBadge date={item.calibration_due} />
                        </td>
                        <td className="px-4 py-3 text-slate-600">{item.assigned_to ?? '-'}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-4 py-3 text-slate-600">{openBorrow?.borrower_name ?? '-'}</td>
                        <td className="px-4 py-3 text-slate-600">
                          {openBorrow ? new Date(openBorrow.borrowed_at).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-1">
                            <Link
                              to={`/equipment/${item.id}/edit`}
                              title="Edit"
                              className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                            >
                              <Pencil className="w-4 h-4" />
                            </Link>
                            {item.status !== 'maintenance' && (
                              <button
                                onClick={() => setActiveEquipment(item)}
                                title={item.status === 'available' ? 'Borrow' : 'Return'}
                                className="p-1.5 rounded hover:bg-slate-100 text-slate-500"
                              >
                                <ArrowRightLeft className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(item)}
                              title="Delete"
                              className="p-1.5 rounded hover:bg-red-50 text-red-500"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                  {filtered.length === 0 && (
                    <tr>
                      <td colSpan={10} className="px-4 py-10 text-center text-slate-400">
                        No equipment found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="md:hidden space-y-3">
            {filtered.map((item) => {
              const openBorrow = openBorrows[item.id]
              return (
                <div key={item.id} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-slate-900">{item.model ?? item.asset_tag}</p>
                      <p className="text-xs text-slate-400">
                        {item.asset_tag} &middot; {item.category}
                      </p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>

                  <dl className="grid grid-cols-2 gap-y-2 gap-x-3 mt-3 text-sm">
                    <div>
                      <dt className="text-xs text-slate-400">Model</dt>
                      <dd className="text-slate-700">{item.model ?? '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Serial</dt>
                      <dd className="text-slate-700">{item.serial_number ?? '-'}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Calibration Due</dt>
                      <dd>
                        <CalibrationBadge date={item.calibration_due} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-400">Equipment Owner</dt>
                      <dd className="text-slate-700">{item.assigned_to ?? '-'}</dd>
                    </div>
                    {openBorrow && (
                      <div className="col-span-2">
                        <dt className="text-xs text-slate-400">Borrowed by</dt>
                        <dd className="text-slate-700">
                          {openBorrow.borrower_name} on {new Date(openBorrow.borrowed_at).toLocaleDateString()}
                        </dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                    <Link
                      to={`/equipment/${item.id}/edit`}
                      className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-2 rounded-lg bg-slate-100 text-slate-700"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </Link>
                    {item.status !== 'maintenance' && (
                      <button
                        onClick={() => setActiveEquipment(item)}
                        className="flex-1 flex items-center justify-center gap-1 text-xs font-medium py-2 rounded-lg bg-slate-100 text-slate-700"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                        {item.status === 'available' ? 'Borrow' : 'Return'}
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(item)}
                      className="flex items-center justify-center gap-1 text-xs font-medium py-2 px-3 rounded-lg bg-red-50 text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
            {filtered.length === 0 && <p className="text-center text-slate-400 text-sm py-10">No equipment found.</p>}
            <Link
              to="/equipment/new"
              className="flex items-center justify-center gap-2 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-lg"
            >
              <PlusCircle className="w-4 h-4" />
              Add Equipment
            </Link>
          </div>
        </>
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
