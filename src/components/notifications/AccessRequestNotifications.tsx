import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, UserCheck, X, Check } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useDoctorAccess } from '../../hooks/useDoctorAccess'
import { supabase, UserProfile } from '../../lib/supabase'
import Button from '../ui/Button'
import Card from '../ui/Card'

interface AccessRequest {
  id: string
  doctor_id: string
  patient_id: string
  granted: boolean
  doctor: UserProfile
}

export default function AccessRequestNotifications() {
  const { profile } = useAuth()
  const { toggleDoctorAccess } = useDoctorAccess(profile?.id || '')
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [showNotifications, setShowNotifications] = useState(false)

  useEffect(() => {
    if (profile?.role === 'patient') {
      fetchPendingRequests()
    }
  }, [profile])

  const fetchPendingRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('doctor_access')
        .select(`
          *,
          doctor:user_profiles!doctor_access_doctor_id_fkey(*)
        `)
        .eq('patient_id', profile?.id)
        .eq('granted', false)
        .is('revoked_at', null)

      if (error) throw error
      setRequests(data || [])
    } catch (error) {
      console.error('Error fetching access requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (doctorId: string) => {
    try {
      await toggleDoctorAccess(doctorId, true)
      await fetchPendingRequests() // Refresh requests
    } catch (error) {
      console.error('Error approving access:', error)
    }
  }

  const handleDeny = async (doctorId: string) => {
    try {
      // Remove the request entirely for denial
      await supabase
        .from('doctor_access')
        .delete()
        .eq('patient_id', profile?.id)
        .eq('doctor_id', doctorId)
      
      await fetchPendingRequests() // Refresh requests
    } catch (error) {
      console.error('Error denying access:', error)
    }
  }

  if (profile?.role !== 'patient' || loading || requests.length === 0) {
    return null
  }

  return (
    <div className="relative">
      {/* Notification Bell */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowNotifications(!showNotifications)}
        className="relative p-2"
      >
        <Bell className="h-5 w-5" />
        {requests.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {requests.length}
          </span>
        )}
      </Button>

      {/* Notifications Dropdown */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-80 z-50"
          >
            <Card className="shadow-xl">
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">Access Requests</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowNotifications(false)}
                    className="p-1"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {requests.map((request) => (
                  <div key={request.id} className="p-4 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-start space-x-3">
                      <div className="p-2 bg-blue-100 rounded-lg flex-shrink-0">
                        <UserCheck className="h-5 w-5 text-blue-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">
                          Dr. {request.doctor.full_name}
                        </p>
                        <p className="text-xs text-gray-600">
                          {request.doctor.specialization}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Requesting access to your medical records
                        </p>
                        <div className="flex space-x-2 mt-3">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(request.doctor_id)}
                            className="flex items-center space-x-1 text-xs px-2 py-1"
                          >
                            <Check className="h-3 w-3" />
                            <span>Approve</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeny(request.doctor_id)}
                            className="text-xs px-2 py-1 text-red-600 border-red-200 hover:bg-red-50"
                          >
                            Deny
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}