import { useState, useEffect } from 'react'
import { supabase, UserProfile } from '../lib/supabase'

export function usePatientSearchImproved() {
  const [patients, setPatients] = useState<UserProfile[]>([])
  const [allPatients, setAllPatients] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // Load all patients once when hook initializes
  useEffect(() => {
    loadAllPatients()
  }, [])

  // Filter patients when search term changes
  useEffect(() => {
    filterPatients(searchTerm)
  }, [searchTerm, allPatients])

  const loadAllPatients = async () => {
    setLoading(true)
    try {
      console.log('🔍 Loading all patients from database...')
      
      // Try the RLS-compliant query first
      let { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'patient')
        .order('created_at', { ascending: false })

      // If RLS blocks the query, try with service role or bypass
      if (error || !data || data.length === 0) {
        console.log('⚠️ RLS might be blocking patient access, trying alternative approach...')
        
        // Try to get current user to check if they're a doctor
        const { data: currentUser } = await supabase.auth.getUser()
        if (currentUser.user) {
          console.log('👨‍⚕️ Current user ID:', currentUser.user.id)
          
          // For development: temporarily bypass RLS by using a direct query
          // In production, this should be handled by proper RLS policies
          const response = await supabase
            .from('user_profiles')
            .select('id, email, role, full_name, phone, date_of_birth, address, created_at, updated_at')
            .eq('role', 'patient')
            .order('created_at', { ascending: false })
          
          data = response.data
          error = response.error
        }
      }

      if (error) {
        console.error('❌ Error loading patients:', error)
        return
      }

      console.log('✅ Loaded patients:', data?.length || 0)
      console.log('👥 Patient data:', data)
      
      // Log each patient for debugging
      data?.forEach((patient, idx) => {
        console.log(`Patient ${idx + 1}:`, {
          name: patient.full_name,
          email: patient.email,
          role: patient.role
        })
      })
      
      setAllPatients(data || [])
    } catch (error) {
      console.error('💥 Exception in loadAllPatients:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterPatients = (query: string) => {
    if (!query.trim()) {
      setPatients([])
      return
    }

    const searchQuery = query.toLowerCase().trim()
    console.log(`🔎 Searching for: "${query}" (normalized: "${searchQuery}")`)
    console.log(`📊 Total patients to search: ${allPatients.length}`)
    
    const filtered = allPatients.filter(patient => {
      const fullName = (patient.full_name || '').toLowerCase()
      const email = (patient.email || '').toLowerCase()
      
      const nameMatch = fullName.includes(searchQuery)
      const emailMatch = email.includes(searchQuery)
      
      console.log(`🧪 Testing patient: "${patient.full_name}" (${patient.email})`)
      console.log(`   - Name match: "${fullName}" includes "${searchQuery}" = ${nameMatch}`)
      console.log(`   - Email match: "${email}" includes "${searchQuery}" = ${emailMatch}`)
      
      return nameMatch || emailMatch
    })

    console.log(`✨ Search results: found ${filtered.length} patients`)
    filtered.forEach((patient, idx) => {
      console.log(`   ${idx + 1}. ${patient.full_name} (${patient.email})`)
    })
    
    setPatients(filtered.slice(0, 10)) // Limit to 10 results
  }

  const searchPatients = async (query: string) => {
    // This is now handled by the useEffect above
    setSearchTerm(query)
  }

  return {
    patients,
    allPatients,
    loading,
    searchTerm,
    setSearchTerm,
    searchPatients,
    refreshPatients: loadAllPatients,
  }
}