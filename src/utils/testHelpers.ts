import { supabase } from '../lib/supabase'

export const createTestPatient = async () => {
  try {
    const testPatients = [
      {
        id: 'test-patient-1',
        email: 'john.patient@test.com',
        role: 'patient',
        full_name: 'John Patient',
        phone: '+1-555-0123',
        date_of_birth: '1990-05-15',
        address: '123 Main St, New York, NY',
      },
      {
        id: 'test-patient-2',
        email: 'jane.smith@test.com', 
        role: 'patient',
        full_name: 'Jane Smith',
        phone: '+1-555-0124',
        date_of_birth: '1985-12-22',
        address: '456 Oak Ave, Los Angeles, CA',
      },
      {
        id: 'test-patient-3',
        email: 'mike.johnson@test.com',
        role: 'patient', 
        full_name: 'Mike Johnson',
        phone: '+1-555-0125',
        date_of_birth: '1992-08-30',
        address: '789 Pine Rd, Chicago, IL',
      },
      // Add the real patient we know exists
      {
        id: '1c488a76-68c2-4169-9d12-80656e62dbee',
        email: 'patient@gmail.com',
        role: 'patient',
        full_name: 'Manjunatha N',
        phone: null,
        date_of_birth: null,
        address: null,
      }
    ]

    // Insert test patients
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert(testPatients, { onConflict: 'id' })

    if (error) {
      console.error('Error creating test patients:', error)
      return { success: false, error }
    }

    console.log('Test patients created successfully:', data)
    return { success: true, data }
  } catch (error) {
    console.error('Error in createTestPatient:', error)
    return { success: false, error }
  }
}

export const getPatientCount = async () => {
  try {
    const { count, error } = await supabase
      .from('user_profiles')
      .select('id', { count: 'exact' })
      .eq('role', 'patient')

    if (error) throw error
    return count || 0
  } catch (error) {
    console.error('Error getting patient count:', error)
    return 0
  }
}