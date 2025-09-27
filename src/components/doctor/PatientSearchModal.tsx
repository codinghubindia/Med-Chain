import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, UserPlus, Users, RefreshCw, Plus } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { usePatientSearchImproved } from '../../hooks/usePatientSearchImproved'
import { createTestPatient } from '../../utils/testHelpers'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Card from '../ui/Card'
import ConsentRequestModal from '../consent/ConsentRequestModal'

interface PatientSearchModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function PatientSearchModal({ isOpen, onClose }: PatientSearchModalProps) {
  const { profile } = useAuth()
  const { patients, allPatients, loading, searchTerm, setSearchTerm, refreshPatients } = usePatientSearchImproved()
  const [selectedPatient, setSelectedPatient] = useState<any>(null)
  const [showConsentRequest, setShowConsentRequest] = useState(false)

  const handleRequestAccess = (patient: any) => {
    setSelectedPatient(patient)
    setShowConsentRequest(true)
  }

  const handleConsentRequestClose = () => {
    setShowConsentRequest(false)
    setSelectedPatient(null)
    // Optionally refresh the search or close the main modal
  }

  const handleCreateTestPatients = async () => {
    const result = await createTestPatient()
    if (result.success) {
      alert('Test patients created successfully! Try searching for "John", "Jane", or "Mike".')
      refreshPatients()
    } else {
      alert('Error creating test patients: ' + JSON.stringify(result.error))
    }
  }

  return (
    <>
      <Modal
        isOpen={isOpen && !showConsentRequest}
        onClose={onClose}
        title="Search & Request Patient Access"
        maxWidth="max-w-2xl"
      >
        <div className="space-y-6">
          {/* Search Input */}
          <div className="space-y-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <Input
                placeholder="Search patients by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex justify-between items-center">
              <p className="text-xs text-gray-500">
                Search by full name or email address • {allPatients.length} patients in system
              </p>
              <div className="flex space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => refreshPatients()}
                  className="text-xs flex items-center space-x-1"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Refresh</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSearchTerm("Manjunatha")}
                  className="text-xs"
                >
                  Find Manjunatha
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleCreateTestPatients}
                  className="text-xs flex items-center space-x-1"
                >
                  <Plus className="h-3 w-3" />
                  <span>Create Test</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Search Results */}
          <div className="space-y-4 max-h-96 overflow-y-auto">
            {loading && (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-gray-600">Searching...</span>
              </div>
            )}

            {!loading && searchTerm && patients.length === 0 && (
              <div className="text-center py-8">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No patients found matching "{searchTerm}"</p>
                <p className="text-sm text-gray-500 mt-1">
                  Try searching with a different name or email address
                </p>
                {allPatients.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-blue-800 font-medium">Debug Info:</p>
                    <p className="text-xs text-blue-600">
                      {allPatients.length} total patients in system
                    </p>
                    <p className="text-xs text-blue-600">
                      Available patients: {allPatients.map(p => p.full_name).join(', ')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {!loading && !searchTerm && (
              <div className="text-center py-8">
                <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">Start typing to search for patients</p>
                <p className="text-sm text-gray-500 mt-1">
                  Search by patient name or email address
                </p>
              </div>
            )}

            {patients.map((patient) => (
              <motion.div
                key={patient.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">{patient.full_name}</h3>
                        <p className="text-sm text-gray-600">{patient.email}</p>
                        {patient.date_of_birth && (
                          <p className="text-xs text-gray-500">
                            DOB: {new Date(patient.date_of_birth).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => handleRequestAccess(patient)}
                      className="flex items-center space-x-2"
                    >
                      <UserPlus className="h-4 w-4" />
                      <span>Request Access</span>
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Footer */}
          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </Modal>

      {/* Consent Request Modal */}
      {selectedPatient && (
        <ConsentRequestModal
          isOpen={showConsentRequest}
          onClose={handleConsentRequestClose}
          patient={selectedPatient}
          doctorId={profile?.id || ''}
        />
      )}
    </>
  )
}