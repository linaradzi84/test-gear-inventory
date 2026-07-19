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

  if (loading) return <div className="p-8 text-slate-500">Loading...</div>
  if (!equipment) return <div className="p-8 text-red-600">Equipment not found.</div>

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Edit Equipment</h1>
        <p className="text-sm text-slate-500">
          {equipment.asset_tag} &middot; {equipment.name}
        </p>
      </div>
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 max-w-2xl">
        <EquipmentForm initialValues={equipment} onSubmit={handleSubmit} submitLabel="Save changes" />
      </div>
    </div>
  )
}
