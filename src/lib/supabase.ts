import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type UserRole = 'patient' | 'doctor'

export interface UserProfile {
  id: string
  email: string
  role: UserRole
  full_name: string
  phone?: string
  date_of_birth?: string
  address?: string
  medical_license?: string // for doctors
  specialization?: string // for doctors
  created_at: string
  updated_at: string
}

export interface MedicalRecord {
  id: string
  patient_id: string
  doctor_id?: string
  title: string
  description: string
  record_type: 'prescription' | 'diagnosis' | 'lab_result' | 'visit_note'
  file_url?: string
  created_at: string
  updated_at: string
}

export interface DoctorAccess {
  id: string
  patient_id: string
  doctor_id: string
  granted: boolean
  granted_at?: string
  revoked_at?: string
}