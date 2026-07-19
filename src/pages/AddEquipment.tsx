import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import EquipmentForm, { EquipmentFormValues } from '../components/EquipmentForm'

export default function AddEquipment() {
  const navigate = useNavigate()

  async function handleSubmit(values: EquipmentFormValues) {
    const { error } = await supabase.from('equipment').insert(values)
    if (error) throw new Error(error.message)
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
