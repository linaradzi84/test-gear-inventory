export type EquipmentStatus = 'available' | 'borrowed' | 'maintenance'

export interface Equipment {
  id: string
  asset_tag: string
  name: string
  category: string
  serial_number: string | null
  status: EquipmentStatus
  location: string | null
  created_at: string
  updated_at: string
}

export interface BorrowRecord {
  id: string
  equipment_id: string
  borrower_name: string
  borrowed_at: string
  expected_return_at: string | null
  returned_at: string | null
  notes: string | null
  created_by: string | null
}
