import { useState } from 'react'
import { FileText, Plus, X } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import { useDoctorPatients } from '../../hooks/useDoctorPatients'

interface AddRecordModalProps {
  isOpen: boolean
  onClose: () => void
  patient: any
  doctorId: string
  onSuccess?: () => void
}

export default function AddRecordModal({ 
  isOpen, 
  onClose, 
  patient, 
  doctorId,
  onSuccess 
}: AddRecordModalProps) {
  const [loading, setLoading] = useState(false)
  const { addPatientRecord } = useDoctorPatients(doctorId)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    recordType: 'prescription' as const,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      const result = await addPatientRecord({
        patient_id: patient.id,
        doctor_id: doctorId,
        title: formData.title,
        description: formData.description,
        record_type: formData.recordType,
      })

      if (result.error) {
        throw result.error
      }

      // Reset form
      setFormData({ title: '', description: '', recordType: 'prescription' })
      onSuccess?.()
      onClose()
    } catch (error) {
      console.error('Error adding record:', error)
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
      title={`Add Record for ${patient?.full_name}`}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Patient Info */}
        <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
          <FileText className="h-5 w-5 text-blue-600" />
          <div>
            <p className="font-medium text-gray-900">{patient?.full_name}</p>
            <p className="text-sm text-gray-600">{patient?.email}</p>
          </div>
        </div>

        <Input
          label="Record Title"
          value={formData.title}
          onChange={(e) => handleInputChange('title', e.target.value)}
          placeholder="e.g., Blood Pressure Medication, Lab Results Review"
          required
        />

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Record Type
          </label>
          <select
            value={formData.recordType}
            onChange={(e) => handleInputChange('recordType', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="prescription">Prescription</option>
            <option value="diagnosis">Diagnosis</option>
            <option value="lab_result">Lab Result</option>
            <option value="visit_note">Visit Note</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Detailed description of the medical record..."
            required
          />
        </div>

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
            disabled={loading || !formData.title || !formData.description}
            isLoading={loading}
            className="flex-1 flex items-center justify-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Add Record</span>
          </Button>
        </div>
      </form>
    </Modal>
  )
}