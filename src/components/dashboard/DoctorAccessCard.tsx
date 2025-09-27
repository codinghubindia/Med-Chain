import { motion } from 'framer-motion'
import { User, Check, X } from 'lucide-react'
import { DoctorAccess, UserProfile } from '../../lib/supabase'
import Card from '../ui/Card'
import Button from '../ui/Button'

interface DoctorAccessCardProps {
  doctorAccess: DoctorAccess & { doctor: UserProfile }
  onToggleAccess: (doctorId: string, granted: boolean) => void
  loading?: boolean
}

export default function DoctorAccessCard({ 
  doctorAccess, 
  onToggleAccess, 
  loading 
}: DoctorAccessCardProps) {
  const { doctor, granted } = doctorAccess

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <motion.div
            className={`p-3 rounded-xl ${
              granted 
                ? 'bg-green-100 text-green-600' 
                : 'bg-gray-100 text-gray-600'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            <User className="h-6 w-6" />
          </motion.div>
          
          <div>
            <h3 className="font-semibold text-gray-900">
              Dr. {doctor.full_name}
            </h3>
            <p className="text-sm text-gray-600">{doctor.specialization}</p>
            <p className="text-xs text-gray-500 mt-1">
              License: {doctor.medical_license}
            </p>
            <div className="flex items-center space-x-2 mt-2">
              <span className={`px-2 py-1 text-xs rounded-full ${
                granted 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {granted ? 'Access Granted' : 'Access Denied'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex space-x-2">
          {!granted ? (
            <Button
              size="sm"
              onClick={() => onToggleAccess(doctor.id, true)}
              disabled={loading}
              className="flex items-center space-x-1"
            >
              <Check className="h-4 w-4" />
              <span>Grant Access</span>
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onToggleAccess(doctor.id, false)}
              disabled={loading}
              className="flex items-center space-x-1 text-red-600 border-red-200 hover:bg-red-50"
            >
              <X className="h-4 w-4" />
              <span>Revoke Access</span>
            </Button>
          )}
        </div>
      </div>

      {granted && doctorAccess.granted_at && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-500">
            Access granted on {new Date(doctorAccess.granted_at).toLocaleDateString()}
          </p>
        </div>
      )}
    </Card>
  )
}