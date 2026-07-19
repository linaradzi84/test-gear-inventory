import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import EquipmentForm, { EquipmentFormValues } from '../components/EquipmentForm'

export default function AddEquipment() {
  const navigate = useNavigate()

  async function handleSubmit(values: EquipmentFormValues) {
    const { borrower_name, ...equipmentFields } = values

    const { data, error } = await supabase.from('equipment').insert(equipmentFields).select('id').single()
    if (error) throw new Error(error.message)

    if (equipmentFields.status === 'borrowed' && borrower_name.trim()) {
      const { data: userData } = await supabase.auth.getUser()
      const { error: borrowError } = await supabase.from('borrow_records').insert({
        equipment_id: data.id,
        borrower_name: borrower_name.trim(),
        created_by: userData.user?.id ?? null,
      })
      if (borrowError) throw new Error(borrowError.message)
    }

    navigate('/equipment')
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Add Equipment</h1>
        <p className="text-sm text-slate-500">Register a new piece of test gear</p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-2xl">
        <EquipmentForm onSubmit={handleSubmit} submitLabel="Add equipment" />
      </div>
    </div>
  )
}
