import { useState, useEffect } from 'react'
import { supabase, MedicalRecord } from '../lib/supabase'

export function useMedicalRecords(patientId: string) {
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (patientId) {
      fetchRecords()
    }
  }, [patientId])

  const fetchRecords = async () => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false })

      if (error) throw error
      setRecords(data || [])
    } catch (error) {
      console.error('Error fetching medical records:', error)
    } finally {
      setLoading(false)
    }
  }

  const addRecord = async (record: Omit<MedicalRecord, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('medical_records')
        .insert(record)
        .select()
        .single()

      if (error) throw error
      setRecords(prev => [data, ...prev])
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  return {
    records,
    loading,
    fetchRecords,
    addRecord,
  }
}