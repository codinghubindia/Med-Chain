import { useState } from 'react'
import { motion } from 'framer-motion'
import { FileText, Upload, Users, TrendingUp, Heart } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useMedicalRecords } from '../hooks/useMedicalRecords'
import { useDoctorAccess } from '../hooks/useDoctorAccess'
import { MedicalRecord } from '../lib/supabase'
import StatsCard from '../components/dashboard/StatsCard'
import MedicalRecordCard from '../components/dashboard/MedicalRecordCard'
import DoctorAccessCard from '../components/dashboard/DoctorAccessCard'
import FileUpload from '../components/dashboard/FileUpload'
import RecordDetailModal from '../components/dashboard/RecordDetailModal'
import Card from '../components/ui/Card'

export default function PatientDashboard() {
  const { profile } = useAuth()
  const { records, loading: recordsLoading, fetchRecords, addRecord } = useMedicalRecords(profile?.id || '')
  const { doctorAccesses, loading: accessLoading, toggleDoctorAccess } = useDoctorAccess(profile?.id || '')
  const [activeTab, setActiveTab] = useState<'overview' | 'records' | 'access'>('overview')
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null)
  const [isRecordDetailOpen, setIsRecordDetailOpen] = useState(false)

  const handleFileUpload = async (fileUrl: string, fileName: string) => {
    await addRecord({
      patient_id: profile?.id || '',
      title: fileName,
      description: 'Uploaded document',
      record_type: 'lab_result',
      file_url: fileUrl,
    })
    fetchRecords()
  }

  const handleViewRecord = (record: MedicalRecord) => {
    setSelectedRecord(record)
    setIsRecordDetailOpen(true)
  }

  const handleCloseRecordDetail = () => {
    setIsRecordDetailOpen(false)
    setSelectedRecord(null)
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: TrendingUp },
    { id: 'records', label: 'Medical Records', icon: FileText },
    { id: 'access', label: 'Doctor Access', icon: Users },
  ]

  if (recordsLoading && accessLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {profile?.full_name}
              </h1>
              <p className="text-gray-600 mt-1">
                Manage your health records and connect with healthcare providers
              </p>
            </div>
            <FileUpload
              patientId={profile?.id || ''}
              onUploadComplete={handleFileUpload}
            />
          </div>
        </motion.div>

        {/* Stats Cards */}
        {activeTab === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
          >
            <StatsCard
              title="Total Records"
              value={records.length}
              icon={FileText}
              color="blue"
            />
            <StatsCard
              title="Connected Doctors"
              value={doctorAccesses.filter(access => access.granted).length}
              icon={Users}
              color="green"
            />
            <StatsCard
              title="Recent Uploads"
              value={records.filter(record => 
                new Date(record.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
              ).length}
              icon={Upload}
              color="teal"
            />
            <StatsCard
              title="Health Score"
              value="92%"
              icon={Heart}
              color="purple"
              trend={{ value: 5, isPositive: true }}
            />
          </motion.div>
        )}

        {/* Tab Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>
        </motion.div>

        {/* Tab Content */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-2 gap-8">
              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Recent Medical Records
                </h3>
                <div className="space-y-3">
                  {records.slice(0, 3).map((record) => (
                    <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-900">{record.title}</p>
                          <p className="text-sm text-gray-600">
                            {new Date(record.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs text-gray-500 capitalize">
                        {record.record_type.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Doctor Access Status
                </h3>
                <div className="space-y-3">
                  {doctorAccesses.slice(0, 3).map((access) => (
                    <div key={access.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <Users className="h-5 w-5 text-teal-600" />
                        <div>
                          <p className="font-medium text-gray-900">
                            Dr. {access.doctor.full_name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {access.doctor.specialization}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        access.granted 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {access.granted ? 'Granted' : 'Denied'}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {activeTab === 'records' && (
            <div>
              {records.length === 0 ? (
                <Card className="p-12 text-center">
                  <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No medical records yet
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Start by uploading your first medical document or prescription.
                  </p>
                  <FileUpload
                    patientId={profile?.id || ''}
                    onUploadComplete={handleFileUpload}
                  />
                </Card>
              ) : (
                <div className="grid gap-6">
                  {records.map((record) => (
                    <MedicalRecordCard 
                      key={record.id} 
                      record={record} 
                      onViewDetails={() => handleViewRecord(record)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'access' && (
            <div>
              {doctorAccesses.length === 0 ? (
                <Card className="p-12 text-center">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No doctor connections yet
                  </h3>
                  <p className="text-gray-600">
                    Doctors will appear here once they request access to your records.
                  </p>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {doctorAccesses.map((access) => (
                    <DoctorAccessCard
                      key={access.id}
                      doctorAccess={access}
                      onToggleAccess={toggleDoctorAccess}
                      loading={accessLoading}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Record Detail Modal */}
        <RecordDetailModal
          record={selectedRecord}
          isOpen={isRecordDetailOpen}
          onClose={handleCloseRecordDetail}
        />
      </div>
    </div>
  )
}