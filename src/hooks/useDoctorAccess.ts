import { useState, useEffect } from 'react'
import { supabase, DoctorAccess, UserProfile } from '../lib/supabase'

export function useDoctorAccess(patientId: string) {
  const [doctorAccesses, setDoctorAccesses] = useState<(DoctorAccess & { doctor: UserProfile })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (patientId) {
      fetchDoctorAccesses()
    }
  }, [patientId])

  const fetchDoctorAccesses = async () => {
    try {
      const { data, error } = await supabase
        .from('doctor_access')
        .select(`
          *,
          doctor:user_profiles!doctor_access_doctor_id_fkey(*)
        `)
        .eq('patient_id', patientId)

      if (error) throw error
      setDoctorAccesses(data || [])
    } catch (error) {
      console.error('Error fetching doctor accesses:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleDoctorAccess = async (doctorId: string, granted: boolean) => {
    try {
      const { data, error } = await supabase
        .from('doctor_access')
        .upsert({
          patient_id: patientId,
          doctor_id: doctorId,
          granted,
          granted_at: granted ? new Date().toISOString() : null,
          revoked_at: !granted ? new Date().toISOString() : null,
        }, {
          onConflict: 'patient_id,doctor_id'
        })

      if (error) throw error
      await fetchDoctorAccesses()
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const createAccessRequest = async (doctorId: string) => {
    try {
      console.log('🔐 Creating access request:', { patientId, doctorId })
      
      // Create a pending access request (granted = false, no revoked_at)
      const { data, error } = await supabase
        .from('doctor_access')
        .insert({
          patient_id: patientId,
          doctor_id: doctorId,
          granted: false,
          granted_at: null,
          revoked_at: null,
        })

      if (error) {
        console.error('❌ Error creating access request:', error)
        throw error
      }
      
      console.log('✅ Access request created successfully:', data)
      return { data, error: null }
    } catch (error) {
      console.error('💥 Error in createAccessRequest:', error)
      return { data: null, error }
    }
  }

  return {
    doctorAccesses,
    loading,
    fetchDoctorAccesses,
    toggleDoctorAccess,
    createAccessRequest,
  }
}