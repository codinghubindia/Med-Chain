import { useState, useEffect } from 'react'
import { supabase, DoctorAccess, UserProfile, MedicalRecord } from '../lib/supabase'

export function useDoctorPatients(doctorId: string) {
  const [patients, setPatients] = useState<(UserProfile & { accessInfo: DoctorAccess })[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (doctorId) {
      fetchDoctorPatients()
    }
  }, [doctorId])

  const fetchDoctorPatients = async () => {
    try {
      const { data, error } = await supabase
        .from('doctor_access')
        .select(`
          *,
          patient:user_profiles!doctor_access_patient_id_fkey(*)
        `)
        .eq('doctor_id', doctorId)
        .eq('granted', true)

      if (error) throw error

      const patientsWithAccess = data?.map(access => ({
        ...access.patient,
        accessInfo: {
          id: access.id,
          patient_id: access.patient_id,
          doctor_id: access.doctor_id,
          granted: access.granted,
          granted_at: access.granted_at,
          revoked_at: access.revoked_at,
        }
      })) || []

      setPatients(patientsWithAccess)
    } catch (error) {
      console.error('Error fetching doctor patients:', error)
    } finally {
      setLoading(false)
    }
  }

  const getPatientRecords = async (patientId: string) => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch (error) {
      console.error('Error fetching patient records:', error)
      return []
    }
  }

  const addPatientRecord = async (record: Omit<MedicalRecord, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .insert(record)
        .select()
        .single()

      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  return {
    patients,
    loading,
    fetchDoctorPatients,
    getPatientRecords,
    addPatientRecord,
  }
}