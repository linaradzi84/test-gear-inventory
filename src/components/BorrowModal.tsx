import { useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import { Equipment } from '../types'

interface Props {
  equipment: Equipment
  onClose: () => void
  onSuccess: () => void
}

// Same modal handles both directions: if the equipment is currently
// available it collects borrower details; if it's currently borrowed
// it just confirms the return and closes the open borrow_records row.
export default function BorrowModal({ equipment, onClose, onSuccess }: Props) {
  const [borrowerName, setBorrowerName] = useState('')
  const [expectedReturn, setExpectedReturn] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const isBorrowing = equipment.status === 'available'

  async function handleBorrow() {
    if (!borrowerName.trim()) {
      setError('Borrower name is required')
      return
    }
    setSubmitting(true)
    setError(null)

    const { data: userData } = await supabase.auth.getUser()

    const { error: insertError } = await supabase.from('borrow_records').insert({
      equipment_id: equipment.id,
      borrower_name: borrowerName.trim(),
      expected_return_at: expectedReturn || null,
      created_by: userData.user?.id ?? null,
    })

    if (insertError) {
      setError(insertError.message)
      setSubmitting(false)
      return
    }

    const { error: updateError } = await supabase
      .from('equipment')
      .update({ status: 'borrowed' })
      .eq('id', equipment.id)

    setSubmitting(false)
    if (updateError) {
      setError(updateError.message)
      return
    }
    onSuccess()
  }

  async function handleReturn() {
    setSubmitting(true)
    setError(null)

    const { data: openRecord, error: fetchError } = await supabase
      .from('borrow_records')
      .select('id')
      .eq('equipment_id', equipment.id)
      .is('returned_at', null)
      .order('borrowed_at', { ascending: false })
      .limit(1)
      .maybeSingle()

    if (fetchError || !openRecord) {
      setError(fetchError?.message ?? 'No active borrow record found for this item')
      setSubmitting(false)
      return
    }

    const { error: updateRecordError } = await supabase
      .from('borrow_records')
      .update({ returned_at: new Date().toISOString() })
      .eq('id', openRecord.id)

    if (updateRecordError) {
      setError(updateRecordError.message)
      setSubmitting(false)
      return
    }

    const { error: updateEquipmentError } = await supabase
      .from('equipment')
      .update({ status: 'available' })
      .eq('id', equipment.id)

    setSubmitting(false)
    if (updateEquipmentError) {
      setError(updateEquipmentError.message)
      return
    }
    onSuccess()
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-sm shadow-lg">
        <h2 className="text-lg font-semibold mb-4">
          {isBorrowing ? `Borrow ${equipment.model ?? equipment.asset_tag}` : `Return ${equipment.model ?? equipment.asset_tag}`}
        </h2>

        {isBorrowing ? (
          <div className="space-y-3">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Borrower name</label>
              <input
                className="w-full border rounded px-3 py-2 text-sm"
                value={borrowerName}
                onChange={(e) => setBorrowerName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Expected return date</label>
              <input
                type="date"
                className="w-full border rounded px-3 py-2 text-sm"
                value={expectedReturn}
                onChange={(e) => setExpectedReturn(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <p className="text-sm text-gray-600">
            Confirm this equipment has been returned and is available again.
          </p>
        )}

        {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

        <div className="flex justify-end gap-2 mt-6">
          <button onClick={onClose} className="px-3 py-2 text-sm rounded border">
            Cancel
          </button>
          <button
            onClick={isBorrowing ? handleBorrow : handleReturn}
            disabled={submitting}
            className="px-3 py-2 text-sm rounded bg-slate-800 text-white disabled:opacity-50"
          >
            {submitting ? 'Saving...' : isBorrowing ? 'Borrow' : 'Confirm return'}
          </button>
        </div>
      </div>
    </div>
  )
}
