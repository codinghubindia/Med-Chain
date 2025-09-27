import { useState } from 'react'
import { UserCheck, Send, X, AlertCircle } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { UserProfile } from '../../lib/supabase'
import { useDoctorAccess } from '../../hooks/useDoctorAccess'

interface ConsentRequestModalProps {
  isOpen: boolean
  onClose: () => void
  patient: UserProfile
  doctorId: string
}

export default function ConsentRequestModal({ 
  isOpen, 
  onClose, 
  patient, 
  doctorId 
}: ConsentRequestModalProps) {
  const [requesting, setRequesting] = useState(false)
  const [message, setMessage] = useState('')
  const { createAccessRequest } = useDoctorAccess(patient.id)

  const handleRequestAccess = async () => {
    setRequesting(true)
    try {
      // Create an access request (pending patient approval)
      const result = await createAccessRequest(doctorId)
      
      if (result.error) {
        alert('Failed to send access request: ' + JSON.stringify(result.error))
        return
      }

      // Show success message
      alert('Access request sent successfully! The patient will be notified and can approve your request.')
      
      onClose()
    } catch (error) {
      alert('An error occurred while sending the access request.')
    } finally {
      setRequesting(false)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Request Patient Access"
      maxWidth="max-w-lg"
    >
      <div className="space-y-6">
        {/* Patient Info */}
        <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg">
          <div className="p-2 bg-blue-100 rounded-lg">
            <UserCheck className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{patient.full_name}</h3>
            <p className="text-sm text-gray-600">{patient.email}</p>
            <p className="text-xs text-gray-500 mt-1">
              DOB: {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'Not provided'}
            </p>
          </div>
        </div>

        {/* Warning Notice */}
        <div className="flex items-start space-x-3 p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-amber-800">Access Request Notice</h4>
            <p className="text-sm text-amber-700 mt-1">
              By requesting access, you agree to handle this patient's medical information 
              according to HIPAA compliance and medical ethics standards.
            </p>
          </div>
        </div>

        {/* Request Message */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Reason for Access Request (Optional)
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="e.g., Consultation for ongoing treatment, Emergency care, Second opinion..."
          />
        </div>

        {/* Actions */}
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </Button>
          <Button
            onClick={handleRequestAccess}
            disabled={requesting}
            isLoading={requesting}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <Send className="h-4 w-4" />
            <span>Send Request</span>
          </Button>
        </div>

        <div className="text-xs text-gray-500 text-center">
          The patient will be notified of your access request and can approve or deny it at any time.
        </div>
      </div>
    </Modal>
  )
}