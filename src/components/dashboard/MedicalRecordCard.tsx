import { motion } from 'framer-motion'
import { FileText, Calendar, User, ExternalLink, Eye } from 'lucide-react'
import { MedicalRecord } from '../../lib/supabase'
import Card from '../ui/Card'
import Button from '../ui/Button'

interface MedicalRecordCardProps {
  record: MedicalRecord
  onViewDetails?: () => void
}

const recordTypeColors = {
  prescription: 'bg-blue-100 text-blue-800',
  diagnosis: 'bg-red-100 text-red-800',
  lab_result: 'bg-green-100 text-green-800',
  visit_note: 'bg-purple-100 text-purple-800',
}

const recordTypeLabels = {
  prescription: 'Prescription',
  diagnosis: 'Diagnosis',
  lab_result: 'Lab Result',
  visit_note: 'Visit Note',
}

export default function MedicalRecordCard({ record, onViewDetails }: MedicalRecordCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <motion.div
            className="p-2 bg-blue-100 rounded-lg"
            whileHover={{ scale: 1.05 }}
          >
            <FileText className="h-5 w-5 text-blue-600" />
          </motion.div>
          <div>
            <h3 className="font-semibold text-gray-900">{record.title}</h3>
            <div className="flex items-center space-x-2 mt-1">
              <span className={`px-2 py-1 text-xs rounded-full ${recordTypeColors[record.record_type]}`}>
                {recordTypeLabels[record.record_type]}
              </span>
            </div>
          </div>
        </div>
        {record.file_url && (
          <motion.a
            href={record.file_url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <ExternalLink className="h-4 w-4" />
          </motion.a>
        )}
      </div>

      {record.description && (
        <p className="text-gray-600 text-sm mb-4">{record.description}</p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <Calendar className="h-3 w-3" />
            <span>{formatDate(record.created_at)}</span>
          </div>
          {record.doctor_id && (
            <div className="flex items-center space-x-1">
              <User className="h-3 w-3" />
              <span>Dr. Smith</span>
            </div>
          )}
        </div>
        <div className="flex space-x-2">
          {onViewDetails && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onViewDetails}
              className="text-xs px-2 py-1 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
            >
              <Eye className="h-3 w-3 mr-1" />
              View Details
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}