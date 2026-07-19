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
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Add Equipment</h1>
      <EquipmentForm onSubmit={handleSubmit} submitLabel="Add equipment" />
    </div>
  )
}
