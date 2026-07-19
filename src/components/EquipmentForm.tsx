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
    <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
      <div>
        <label className="block text-sm text-gray-600 mb-1">Asset tag</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.asset_tag}
          onChange={(e) => update('asset_tag', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Name</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.name}
          onChange={(e) => update('name', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Category</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.category}
          onChange={(e) => update('category', e.target.value)}
          placeholder="e.g. OTDR, Spectrum Analyzer"
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Model</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.model}
          onChange={(e) => update('model', e.target.value)}
          placeholder="e.g. EXFO FTB-1"
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Serial number</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.serial_number}
          onChange={(e) => update('serial_number', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Calibration due</label>
        <input
          type="date"
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.calibration_due}
          onChange={(e) => update('calibration_due', e.target.value)}
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Assigned to</label>
        <input
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.assigned_to}
          onChange={(e) => update('assigned_to', e.target.value)}
          placeholder="e.g. Field Team A"
        />
      </div>
      <div>
        <label className="block text-sm text-gray-600 mb-1">Status</label>
        <select
          className="w-full border rounded px-3 py-2 text-sm"
          value={values.status}
          onChange={(e) => update('status', e.target.value as EquipmentStatus)}
        >
          <option value="available">Available</option>
          <option value="borrowed">Borrowed</option>
          <option value="maintenance">Maintenance</option>
        </select>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="px-4 py-2 text-sm rounded bg-slate-800 text-white disabled:opacity-50"
      >
        {submitting ? 'Saving...' : submitLabel}
      </button>
    </form>
  )
}
