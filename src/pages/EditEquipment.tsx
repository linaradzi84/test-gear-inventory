import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Equipment } from '../types'
import EquipmentForm, { EquipmentFormValues } from '../components/EquipmentForm'

export default function EditEquipment() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const [openBorrowId, setOpenBorrowId] = useState<string | null>(null)
  const [openBorrowerName, setOpenBorrowerName] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) loadEquipment(id)
  }, [id])

  async function loadEquipment(equipmentId: string) {
    const { data } = await supabase.from('equipment').select('*').eq('id', equipmentId).single()
    setEquipment(data)

    const { data: openBorrow } = await supabase
      .from('borrow_records')
      .select('id, borrower_name')
      .eq('equipment_id', equipmentId)
      .is('returned_at', null)
      .maybeSingle()

    if (openBorrow) {
      setOpenBorrowId(openBorrow.id)
      setOpenBorrowerName(openBorrow.borrower_name)
    }

    setLoading(false)
  }

  async function handleSubmit(values: EquipmentFormValues) {
    if (!id) return
    const { borrower_name, ...equipmentFields } = values

    const { error } = await supabase.from('equipment').update(equipmentFields).eq('id', id)
    if (error) throw new Error(error.message)

    if (equipmentFields.status === 'borrowed') {
      const trimmedName = borrower_name.trim()
      if (openBorrowId) {
        if (trimmedName && trimmedName !== openBorrowerName) {
          const { error: updateError } = await supabase
            .from('borrow_records')
            .update({ borrower_name: trimmedName })
            .eq('id', openBorrowId)
          if (updateError) throw new Error(updateError.message)
        }
      } else if (trimmedName) {
        const { data: userData } = await supabase.auth.getUser()
        const { error: insertError } = await supabase.from('borrow_records').insert({
          equipment_id: id,
          borrower_name: trimmedName,
          created_by: userData.user?.id ?? null,
        })
        if (insertError) throw new Error(insertError.message)
      }
    } else if (openBorrowId) {
      // Status was changed away from "borrowed" here instead of via the
      // Return button -- close the open borrow record so it doesn't stay
      // dangling while the equipment shows as available/maintenance.
      const { error: returnError } = await supabase
        .from('borrow_records')
        .update({ returned_at: new Date().toISOString() })
        .eq('id', openBorrowId)
      if (returnError) throw new Error(returnError.message)
    }

    navigate('/equipment')
  }

  if (loading) return <div className="p-8 text-slate-500">Loading...</div>
  if (!equipment) return <div className="p-8 text-red-600">Equipment not found.</div>

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Edit Equipment</h1>
        <p className="text-sm text-slate-500">
          {equipment.asset_tag} &middot; {equipment.model ?? equipment.category}
        </p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-2xl">
        <EquipmentForm
          initialValues={equipment}
          initialBorrowerName={openBorrowerName}
          onSubmit={handleSubmit}
          submitLabel="Save changes"
        />
      </div>
    </div>
  )
}
