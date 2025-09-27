import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowLeft, FileText } from 'lucide-react'
import { useDoctorPatients } from '../../hooks/useDoctorPatients'
import { MedicalRecord } from '../../lib/supabase'
import Button from '../ui/Button'
import Card from '../ui/Card'
import MedicalRecordCard from '../dashboard/MedicalRecordCard'
import RecordDetailModal from '../dashboard/RecordDetailModal'

interface PatientRecordsViewProps {
  patient: any
  doctorId: string
  onBack: () => void
}

export default function PatientRecordsView({ patient, doctorId, onBack }: PatientRecordsViewProps) {
  const { getPatientRecords } = useDoctorPatients(doctorId)
  const [records, setRecords] = useState<MedicalRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [isRecordDetailOpen, setIsRecordDetailOpen] = useState(false)

  useEffect(() => {
    fetchRecords()
  }, [patient.id])

  const fetchRecords = async () => {
    setLoading(true)
    try {
      const patientRecords = await getPatientRecords(patient.id)
      setRecords(patientRecords)
    } catch (error) {
      console.error('Error fetching patient records:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewRecord = (record: MedicalRecord) => {
    setSelectedRecord(record)
    setIsRecordDetailOpen(true)
  }

  const handleCloseRecordDetail = () => {
    setIsRecordDetailOpen(false)
    setSelectedRecord(null)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Patients
          </Button>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {patient.full_name}'s Medical Records
            </h2>
            <p className="text-gray-600">
              {records.length} record{records.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
      </div>

      {/* Records List */}
      {records.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No medical records found
          </h3>
          <p className="text-gray-600">
            This patient hasn't uploaded any medical records yet.
          </p>
        </Card>
      ) : (
        <div className="grid gap-6">
          {records.map((record) => (
            <motion.div
              key={record.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <MedicalRecordCard 
                record={record} 
                onViewDetails={() => handleViewRecord(record)}
              />
            </motion.div>
          ))}
        </div>
      )}

      {/* Record Detail Modal */}
      <RecordDetailModal
        record={selectedRecord}
        isOpen={isRecordDetailOpen}
        onClose={handleCloseRecordDetail}
      />
    </div>
  )
}