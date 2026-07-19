import { EquipmentStatus } from '../types'

const STYLES: Record<EquipmentStatus, string> = {
  available: 'bg-green-100 text-green-800',
  borrowed: 'bg-amber-100 text-amber-800',
  maintenance: 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status }: { status: EquipmentStatus }) {
  return (
    <span className={`px-2 py-1 rounded text-xs font-medium capitalize ${STYLES[status]}`}>
      {status}
    </span>
  )
}
