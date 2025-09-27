import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Save, X } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { UserRole } from '../../lib/supabase'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Modal from '../ui/Modal'

interface ProfileSettingsProps {
  isOpen: boolean
  onClose: () => void
}

export default function ProfileSettings({ isOpen, onClose }: ProfileSettingsProps) {
  const { user, profile, createProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  
  const [formData, setFormData] = useState({
    fullName: profile?.full_name || '',
    role: (profile?.role || 'patient') as UserRole,
    phone: profile?.phone || '',
    dateOfBirth: profile?.date_of_birth || '',
    address: profile?.address || '',
    medicalLicense: profile?.medical_license || '',
    specialization: profile?.specialization || '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')

    try {
      const userData = {
        full_name: formData.fullName,
        role: formData.role,
        phone: formData.phone || undefined,
        date_of_birth: formData.dateOfBirth || undefined,
        address: formData.address || undefined,
        medical_license: formData.role === 'doctor' ? formData.medicalLicense || undefined : undefined,
        specialization: formData.role === 'doctor' ? formData.specialization || undefined : undefined,
      }

      const { error: updateError } = await createProfile(userData)
      
      if (updateError) {
        throw updateError
      }
      
      setSuccess('Profile updated successfully!')
      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err: any) {
      setError(err.message || 'Failed to update profile')
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Profile Settings"
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
          >
            {error}
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm"
          >
            {success}
          </motion.div>
        )}

        <div className="flex items-center space-x-3 mb-4">
          <div className="p-2 bg-blue-100 rounded-lg">
            <User className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">{user?.email}</p>
            <p className="text-sm text-gray-500">Update your profile information</p>
          </div>
        </div>

        <Input
          label="Full Name"
          value={formData.fullName}
          onChange={(e) => handleInputChange('fullName', e.target.value)}
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Role
          </label>
          <select
            value={formData.role}
            onChange={(e) => handleInputChange('role', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={!!profile} // Don't allow role changes after profile is created
          >
            <option value="patient">Patient</option>
            <option value="doctor">Doctor</option>
          </select>
          {profile && (
            <p className="text-xs text-gray-500 mt-1">Role cannot be changed after account creation</p>
          )}
        </div>

        <Input
          label="Phone"
          type="tel"
          value={formData.phone}
          onChange={(e) => handleInputChange('phone', e.target.value)}
        />

        <Input
          label="Date of Birth"
          type="date"
          value={formData.dateOfBirth}
          onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
        />

        <Input
          label="Address"
          value={formData.address}
          onChange={(e) => handleInputChange('address', e.target.value)}
        />

        {formData.role === 'doctor' && (
          <>
            <Input
              label="Medical License"
              value={formData.medicalLicense}
              onChange={(e) => handleInputChange('medicalLicense', e.target.value)}
              required
            />
            <Input
              label="Specialization"
              value={formData.specialization}
              onChange={(e) => handleInputChange('specialization', e.target.value)}
              required
            />
          </>
        )}

        <div className="flex space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </Button>
          <Button
            type="submit"
            disabled={loading}
            isLoading={loading}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>Save Changes</span>
          </Button>
        </div>
      </form>
    </Modal>
  )
}