import { motion } from 'framer-motion'
import { 
  FileText, 
  Calendar, 
  User, 
  ExternalLink, 
  Pill,
  Stethoscope,
  FlaskConical,
  ClipboardList,
  Download
} from 'lucide-react'
import { MedicalRecord } from '../../lib/supabase'
import { useDoctorInfo } from '../../hooks/useDoctorInfo'
import Modal from '../ui/Modal'
import Button from '../ui/Button'

interface RecordDetailModalProps {
  record: MedicalRecord | null
  isOpen: boolean
  onClose: () => void
  doctorName?: string
}

const recordTypeIcons = {
  prescription: Pill,
  diagnosis: Stethoscope,
  lab_result: FlaskConical,
  visit_note: ClipboardList,
}

const recordTypeColors = {
  prescription: 'bg-blue-100 text-blue-800 border-blue-200',
  diagnosis: 'bg-red-100 text-red-800 border-red-200',
  lab_result: 'bg-green-100 text-green-800 border-green-200',
  visit_note: 'bg-purple-100 text-purple-800 border-purple-200',
}

const recordTypeLabels = {
  prescription: 'Prescription',
  diagnosis: 'Diagnosis',
  lab_result: 'Lab Result',
  visit_note: 'Visit Note',
}

export default function RecordDetailModal({ record, isOpen, onClose, doctorName }: RecordDetailModalProps) {
  const { doctor } = useDoctorInfo(record?.doctor_id || null)
  
  if (!record) return null

  const IconComponent = recordTypeIcons[record.record_type]
  const displayDoctorName = doctor ? `Dr. ${doctor.full_name}` : doctorName || (record.doctor_id ? 'Dr. Unknown' : null)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const parsePrescriptionDetails = (description: string) => {
    // Try to parse structured prescription data
    const lines = description.split('\n')
    const medications: Array<{ name: string; dosage: string; frequency: string; duration: string; instructions?: string }> = []
    let generalInstructions = ''
    
    let currentMed: any = {}
    let isInMedSection = false
    
    lines.forEach(line => {
      const trimmed = line.trim()
      if (!trimmed) return
      
      // Check for medication patterns
      if (trimmed.toLowerCase().includes('medication:') || trimmed.toLowerCase().includes('medicine:') || trimmed.match(/^\d+\./)) {
        if (currentMed.name) {
          medications.push({ ...currentMed })
        }
        currentMed = { name: trimmed.replace(/^(\d+\.|medication:|medicine:)/i, '').trim() }
        isInMedSection = true
      } else if (isInMedSection && trimmed.toLowerCase().includes('dosage:')) {
        currentMed.dosage = trimmed.replace(/dosage:/i, '').trim()
      } else if (isInMedSection && trimmed.toLowerCase().includes('frequency:')) {
        currentMed.frequency = trimmed.replace(/frequency:/i, '').trim()
      } else if (isInMedSection && trimmed.toLowerCase().includes('duration:')) {
        currentMed.duration = trimmed.replace(/duration:/i, '').trim()
      } else if (isInMedSection && (trimmed.toLowerCase().includes('instructions:') || trimmed.toLowerCase().includes('note:'))) {
        currentMed.instructions = trimmed.replace(/(instructions:|note:)/i, '').trim()
      } else if (!isInMedSection || trimmed.toLowerCase().includes('general')) {
        generalInstructions += trimmed + '\n'
        isInMedSection = false
      }
    })
    
    if (currentMed.name) {
      medications.push({ ...currentMed })
    }
    
    return { medications, generalInstructions: generalInstructions.trim() }
  }

  const renderPrescriptionContent = () => {
    if (record.record_type !== 'prescription') {
      return (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 whitespace-pre-line">{record.description}</p>
        </div>
      )
    }

    const { medications, generalInstructions } = parsePrescriptionDetails(record.description)

    if (medications.length === 0) {
      return (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-700 whitespace-pre-line">{record.description}</p>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div>
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center">
            <Pill className="h-4 w-4 mr-2 text-blue-600" />
            Prescribed Medications
          </h4>
          <div className="space-y-4">
            {medications.map((med, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-blue-50 border border-blue-200 rounded-lg p-4"
              >
                <h5 className="font-medium text-blue-900 mb-2">{med.name}</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                  {med.dosage && (
                    <div>
                      <span className="font-medium text-gray-600">Dosage:</span>
                      <p className="text-gray-800">{med.dosage}</p>
                    </div>
                  )}
                  {med.frequency && (
                    <div>
                      <span className="font-medium text-gray-600">Frequency:</span>
                      <p className="text-gray-800">{med.frequency}</p>
                    </div>
                  )}
                  {med.duration && (
                    <div>
                      <span className="font-medium text-gray-600">Duration:</span>
                      <p className="text-gray-800">{med.duration}</p>
                    </div>
                  )}
                </div>
                {med.instructions && (
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <span className="font-medium text-gray-600">Instructions:</span>
                    <p className="text-gray-800 text-sm mt-1">{med.instructions}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        {generalInstructions && (
          <div>
            <h4 className="font-semibold text-gray-900 mb-2">General Instructions</h4>
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="text-gray-700 text-sm whitespace-pre-line">{generalInstructions}</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  const handleDownload = async () => {
    if (record.file_url) {
      try {
        const response = await fetch(record.file_url)
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `${record.title.replace(/[^a-z0-9]/gi, '_')}.pdf`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
      } catch (error) {
        console.error('Error downloading file:', error)
      }
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={record.title} maxWidth="max-w-4xl">
      <div>
        {/* Record Info */}
        <div className="flex items-start space-x-4 mb-6">
          <motion.div
            className={`p-3 rounded-lg border ${recordTypeColors[record.record_type]}`}
            whileHover={{ scale: 1.05 }}
          >
            <IconComponent className="h-6 w-6" />
          </motion.div>
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <span className={`px-3 py-1 text-sm rounded-full border ${recordTypeColors[record.record_type]}`}>
                {recordTypeLabels[record.record_type]}
              </span>
              <div className="flex items-center text-sm text-gray-500">
                <Calendar className="h-4 w-4 mr-1" />
                {formatDate(record.created_at)}
              </div>
            </div>
          </div>
        </div>

        {/* Doctor Info */}
        {displayDoctorName && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-2">
              <User className="h-4 w-4 text-gray-600" />
              <span className="font-medium text-gray-900">
                {displayDoctorName}
              </span>
              {doctor?.specialization && (
                <span className="text-sm text-gray-600">
                  • {doctor.specialization}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mb-6">
          {renderPrescriptionContent()}
        </div>

        {/* File Attachment */}
        {record.file_url && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="font-medium text-blue-900">Attached File</p>
                  <p className="text-sm text-blue-700">Click to view or download</p>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Download className="h-4 w-4 mr-1" />
                  Download
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => window.open(record.file_url, '_blank')}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <ExternalLink className="h-4 w-4 mr-1" />
                  View
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-3">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {record.file_url && (
            <Button
              onClick={() => window.open(record.file_url, '_blank')}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              Open File
            </Button>
          )}
        </div>
      </div>
    </Modal>
  )
}