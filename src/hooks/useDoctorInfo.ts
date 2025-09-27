import { useState, useEffect } from 'react'
import { supabase, UserProfile } from '../lib/supabase'

export function useDoctorInfo(doctorId: string | null) {
  const [doctor, setDoctor] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (doctorId) {
      fetchDoctorInfo()
    } else {
      setDoctor(null)
    }
  }, [doctorId])

  const fetchDoctorInfo = async () => {
    if (!doctorId) return

    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', doctorId)
        .eq('role', 'doctor')
        .single()

      if (error) {
        console.error('Error fetching doctor info:', error)
        return
      }

      setDoctor(data)
    } catch (error) {
      console.error('Error in fetchDoctorInfo:', error)
    } finally {
      setLoading(false)
    }
  }

  return {
    doctor,
    loading,
  }
}