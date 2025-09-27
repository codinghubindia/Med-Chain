import { useState } from 'react'
import { motion } from 'framer-motion'
import { Users, FileText, Plus, Search } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import { useDoctorPatients } from '../hooks/useDoctorPatients'
import StatsCard from '../components/dashboard/StatsCard'
import Card from '../components/ui/Card'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'
import PatientSearchModal from '../components/doctor/PatientSearchModal'
import AddRecordModal from '../components/doctor/AddRecordModal'
import PatientRecordsView from '../components/doctor/PatientRecordsView'
import PrescriptionModal from '../components/doctor/PrescriptionModal'

export default function DoctorDashboard() {
  const { profile } = useAuth()
  const { patients, fetchDoctorPatients, addPatientRecord } = useDoctorPatients(profile?.id || '')
  const [searchTerm, setSearchTerm] = useState('')
  const [showPatientSearch, setShowPatientSearch] = useState(false)
  const [showAddRecord, setShowAddRecord] = useState(false)
  const [showPrescription, setShowPrescription] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [viewingPatientRecords, setViewingPatientRecords] = useState<any>(null)

  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleAddRecord = (patient: any) => {
    setSelectedPatient(patient)
    setShowAddRecord(true)
  }

  const handleViewRecords = (patient: any) => {
    setViewingPatientRecords(patient)
  }

  const handleBackToPatients = () => {
    setViewingPatientRecords(null)
  }

  const handleRecordAdded = () => {
    fetchDoctorPatients() // Refresh patient list
  }

  const handleCreatePrescription = (patient: any) => {
    setSelectedPatient(patient)
    setShowPrescription(true)
  }

  const handlePrescriptionSave = async (prescriptionData: any) => {
    try {
      await addPatientRecord(prescriptionData)
      fetchDoctorPatients()
    } catch (error) {
      console.error('Error saving prescription:', error)
    }
  }

  // Show patient records view if a patient is selected
  if (viewingPatientRecords) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <PatientRecordsView
            patient={viewingPatientRecords}
            doctorId={profile?.id || ''}
            onBack={handleBackToPatients}
          />
        </div>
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
                Good morning, Dr. {profile?.full_name}
              </h1>
              <p className="text-gray-600 mt-1">
                {profile?.specialization} • {patients.length} active patients
              </p>
            </div>
            <div className="flex space-x-3">
              <Button 
                variant="outline"
                onClick={() => setShowPatientSearch(true)}
                className="flex items-center space-x-2"
              >
                <Search className="h-4 w-4" />
                <span>Find Patients</span>
              </Button>
              <Button 
                className="flex items-center space-x-2"
                onClick={() => patients.length > 0 ? handleCreatePrescription(patients[0]) : setShowPatientSearch(true)}
              >
                <Plus className="h-4 w-4" />
                <span>New Prescription</span>
              </Button>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8"
        >
          <StatsCard
            title="Active Patients"
            value={patients.length}
            icon={Users}
            color="blue"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Today's Appointments"
            value={5}
            icon={FileText}
            color="green"
          />
          <StatsCard
            title="Pending Reviews"
            value={8}
            icon={FileText}
            color="teal"
          />
          <StatsCard
            title="Prescriptions Issued"
            value={23}
            icon={Plus}
            color="purple"
            trend={{ value: 8, isPositive: true }}
          />
        </motion.div>

        {/* Patient Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <Card className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search patients by name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Button variant="outline">
                Advanced Search
              </Button>
            </div>
          </Card>
        </motion.div>

        {/* Patients List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                Patient Records
              </h2>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredPatients.length === 0 ? (
                <div className="p-8 text-center">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    No patients with access yet
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Search for patients and request access to their medical records.
                  </p>
                  <Button onClick={() => setShowPatientSearch(true)}>
                    Find Patients
                  </Button>
                </div>
              ) : (
                filteredPatients.map((patient, index) => (
                <motion.div
                  key={patient.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="px-6 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">
                          {patient.full_name}
                        </p>
                        <p className="text-sm text-gray-600">
                          {patient.email}
                        </p>
                        <p className="text-xs text-gray-500">
                          Access granted: {patient.accessInfo.granted_at ? new Date(patient.accessInfo.granted_at).toLocaleDateString() : 'N/A'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-900">
                        DOB: {patient.date_of_birth ? new Date(patient.date_of_birth).toLocaleDateString() : 'Not provided'}
                      </p>
                      <div className="flex space-x-2 mt-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleViewRecords(patient)}
                        >
                          View Records
                        </Button>
                        <Button 
                          size="sm"
                          onClick={() => handleCreatePrescription(patient)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          New Prescription
                        </Button>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => handleAddRecord(patient)}
                        >
                          Add Record
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )))}
            </div>
          </Card>
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 grid md:grid-cols-2 gap-6"
        >
          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Recent Activity
            </h3>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm text-gray-900">
                    New prescription issued to John Doe
                  </p>
                  <p className="text-xs text-gray-500">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm text-gray-900">
                    Lab results reviewed for Jane Smith
                  </p>
                  <p className="text-xs text-gray-500">4 hours ago</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-teal-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-sm text-gray-900">
                    Patient consultation completed
                  </p>
                  <p className="text-xs text-gray-500">6 hours ago</p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Today's Schedule
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Morning Rounds</p>
                  <p className="text-sm text-gray-600">Ward A & B</p>
                </div>
                <span className="text-sm text-blue-600">9:00 AM</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Patient Consultations</p>
                  <p className="text-sm text-gray-600">Room 305</p>
                </div>
                <span className="text-sm text-green-600">2:00 PM</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-teal-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">Department Meeting</p>
                  <p className="text-sm text-gray-600">Conference Room</p>
                </div>
                <span className="text-sm text-teal-600">4:30 PM</span>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>

      {/* Patient Search Modal */}
      <PatientSearchModal
        isOpen={showPatientSearch}
        onClose={() => setShowPatientSearch(false)}
      />

      {/* Add Record Modal */}
      <AddRecordModal
        isOpen={showAddRecord}
        onClose={() => setShowAddRecord(false)}
        patient={selectedPatient}
        doctorId={profile?.id || ''}
        onSuccess={handleRecordAdded}
      />

      {/* Prescription Modal */}
      <PrescriptionModal
        isOpen={showPrescription}
        onClose={() => setShowPrescription(false)}
        patient={selectedPatient}
        doctorId={profile?.id || ''}
        onSave={handlePrescriptionSave}
      />
    </div>
  )
}