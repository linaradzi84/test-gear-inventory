import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { Equipment } from '../types'
import EquipmentForm, { EquipmentFormValues } from '../components/EquipmentForm'

export default function EditEquipment() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [equipment, setEquipment] = useState<Equipment | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) loadEquipment(id)
  }, [id])

  async function loadEquipment(equipmentId: string) {
    const { data } = await supabase.from('equipment').select('*').eq('id', equipmentId).single()
    setEquipment(data)
    setLoading(false)
  }

  async function handleSubmit(values: EquipmentFormValues) {
    if (!id) return
    const { error } = await supabase.from('equipment').update(values).eq('id', id)
    if (error) throw new Error(error.message)
    navigate('/equipment')
  }

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>
  if (!equipment) return <div className="p-8 text-red-600">Equipment not found.</div>

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold mb-6">Edit Equipment</h1>
      <EquipmentForm initialValues={equipment} onSubmit={handleSubmit} submitLabel="Save changes" />
    </div>
  )
}
