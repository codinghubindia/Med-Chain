import { useState, useEffect } from 'react'
import { supabase, UserProfile } from '../lib/supabase'

export function usePatientSearch() {
  const [patients, setPatients] = useState<UserProfile[]>([])
  const [loading, setLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const searchPatients = async (query: string) => {
    if (!query.trim()) {
      setPatients([])
      return
    }

    setLoading(true)
    try {
      // Use a more flexible search approach
      const searchQuery = query.trim()
      
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('role', 'patient')
        .or(`full_name.ilike.*${searchQuery}*,email.ilike.*${searchQuery}*`)
        .limit(10)

      if (error) {
        console.error('Search error:', error)
        // Fallback to a simpler search if the first one fails
        const { data: fallbackData, error: fallbackError } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('role', 'patient')
          .textSearch('full_name', searchQuery)
          .limit(10)
        
        if (fallbackError) {
          console.error('Fallback search error:', fallbackError)
          // Last resort: get all patients and filter client-side
          const { data: allPatients, error: allError } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('role', 'patient')
            .limit(50)
          
          if (allError) throw allError
          
          const filteredPatients = allPatients?.filter(patient => 
            patient.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            patient.email.toLowerCase().includes(searchQuery.toLowerCase())
          ) || []
          
          setPatients(filteredPatients.slice(0, 10))
        } else {
          setPatients(fallbackData || [])
        }
      } else {
        setPatients(data || [])
      }
    } catch (error) {
      console.error('Error searching patients:', error)
      setPatients([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchPatients(searchTerm)
    }, 300) // Debounce search

    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  return {
    patients,
    loading,
    searchTerm,
    setSearchTerm,
    searchPatients,
  }
}