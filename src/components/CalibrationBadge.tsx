import { getCalibrationStatus, formatDate } from '../lib/calibration'

const STYLES = {
  overdue: 'bg-red-100 text-red-700',
  'due-soon': 'bg-amber-100 text-amber-700',
  ok: 'bg-slate-100 text-slate-600',
} as const

export default function CalibrationBadge({ date }: { date: string | null }) {
  const status = getCalibrationStatus(date)
  if (status === 'none') return <span className="text-slate-400 text-sm">-</span>

  return <span className={`text-xs font-medium px-2 py-1 rounded ${STYLES[status]}`}>{formatDate(date)}</span>
}
