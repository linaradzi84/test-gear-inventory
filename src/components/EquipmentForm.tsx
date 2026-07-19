import { FormEvent, useState } from 'react'
import { Equipment, EquipmentStatus } from '../types'

export interface EquipmentFormValues {
  asset_tag: string
  name: string
  category: string
  model: string
  serial_number: string
  status: EquipmentStatus
  calibration_due: string
  assigned_to: string
}

interface Props {
  initialValues?: Partial<Equipment>
  onSubmit: (values: EquipmentFormValues) => Promise<void>
  submitLabel: string
}

const inputClass = 'w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400'
const labelClass = 'block text-sm font-medium text-slate-600 mb-1'

// Shared by AddEquipment and EditEquipment. Status is editable here mainly
// for marking an item under maintenance -- the "borrowed" transition should
// normally go through the Borrow/Return flow so a borrow_records row stays
// in sync with equipment.status.
export default function EquipmentForm({ initialValues, onSubmit, submitLabel }: Props) {
  const [values, setValues] = useState<EquipmentFormValues>({
    asset_tag: initialValues?.asset_tag ?? '',
    name: initialValues?.name ?? '',
    category: initialValues?.category ?? '',
    model: initialValues?.model ?? '',
    serial_number: initialValues?.serial_number ?? '',
    status: initialValues?.status ?? 'available',
    calibration_due: initialValues?.calibration_due ?? '',
    assigned_to: initialValues?.assigned_to ?? '',
  })
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function update<K extends keyof EquipmentFormValues>(key: K, value: EquipmentFormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!values.asset_tag.trim() || !values.name.trim() || !values.category.trim()) {
      setError('Asset tag, name, and category are required')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Asset tag</label>
          <input className={inputClass} value={values.asset_tag} onChange={(e) => update('asset_tag', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Name</label>
          <input className={inputClass} value={values.name} onChange={(e) => update('name', e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <input
            className={inputClass}
            value={values.category}
            onChange={(e) => update('category', e.target.value)}
            placeholder="e.g. OTDR, Spectrum Analyzer"
          />
        </div>
        <div>
          <label className={labelClass}>Model</label>
          <input
            className={inputClass}
            value={values.model}
            onChange={(e) => update('model', e.target.value)}
            placeholder="e.g. EXFO FTB-1"
          />
        </div>
        <div>
          <label className={labelClass}>Serial number</label>
          <input
            className={inputClass}
            value={values.serial_number}
            onChange={(e) => update('serial_number', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Calibration due</label>
          <input
            type="date"
            className={inputClass}
            value={values.calibration_due}
            onChange={(e) => update('calibration_due', e.target.value)}
          />
        </div>
        <div>
          <label className={labelClass}>Assigned to</label>
          <input
            className={inputClass}
            value={values.assigned_to}
            onChange={(e) => update('assigned_to', e.target.value)}
            placeholder="e.g. Field Team A"
          />
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select className={inputClass} value={values.status} onChange={(e) => update('status', e.target.value as EquipmentStatus)}>
            <option value="available">Available</option>
            <option value="borrowed">Borrowed</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="px-5 py-2.5 text-sm font-medium rounded-lg bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}
