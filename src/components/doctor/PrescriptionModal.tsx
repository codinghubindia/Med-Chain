import { useState } from 'react'
import { Plus, Trash2, Pill, Save } from 'lucide-react'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import Input from '../ui/Input'

interface Medication {
  name: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
}

interface PrescriptionModalProps {
  isOpen: boolean
  onClose: () => void
  patient: any
  doctorId: string
  onSave: (prescriptionData: any) => void
}

export default function PrescriptionModal({ 
  isOpen, 
  onClose, 
  patient, 
  doctorId, 
  onSave 
}: PrescriptionModalProps) {
  const [medications, setMedications] = useState<Medication[]>([
    { name: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ])
  const [generalInstructions, setGeneralInstructions] = useState('')
  const [followUp, setFollowUp] = useState('')

  const addMedication = () => {
    setMedications([...medications, { 
      name: '', dosage: '', frequency: '', duration: '', instructions: '' 
    }])
  }

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index))
    }
  }

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updatedMeds = [...medications]
    updatedMeds[index] = { ...updatedMeds[index], [field]: value }
    setMedications(updatedMeds)
  }

  const generatePrescriptionText = () => {
    let text = ''
    
    medications.forEach((med, index) => {
      if (med.name.trim()) {
        text += `${index + 1}. Medication: ${med.name}\n`
        if (med.dosage) text += `   Dosage: ${med.dosage}\n`
        if (med.frequency) text += `   Frequency: ${med.frequency}\n`
        if (med.duration) text += `   Duration: ${med.duration}\n`
        if (med.instructions) text += `   Instructions: ${med.instructions}\n`
        text += '\n'
      }
    })
    
    if (generalInstructions) {
      text += `General Instructions:\n${generalInstructions}\n\n`
    }
    
    if (followUp) {
      text += `Follow-up: ${followUp}\n`
    }
    
    return text.trim()
  }

  const handleSave = () => {
    const prescriptionText = generatePrescriptionText()
    const title = `Prescription - ${new Date().toLocaleDateString()}`
    
    onSave({
      patient_id: patient.id,
      doctor_id: doctorId,
      title,
      description: prescriptionText,
      record_type: 'prescription',
    })
    
    // Reset form
    setMedications([{ name: '', dosage: '', frequency: '', duration: '', instructions: '' }])
    setGeneralInstructions('')
    setFollowUp('')
    onClose()
  }

  const isValid = medications.some(med => med.name.trim())

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Create Prescription for ${patient?.full_name}`}
      maxWidth="max-w-4xl"
    >
      <div className="space-y-6">
        {/* Patient Info */}
        <div className="bg-blue-50 p-4 rounded-lg">
          <h3 className="font-medium text-blue-900 mb-2">Patient Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-blue-700">Name:</span>
              <span className="ml-2 text-blue-900 font-medium">{patient?.full_name}</span>
            </div>
            <div>
              <span className="text-blue-700">Date:</span>
              <span className="ml-2 text-blue-900 font-medium">
                {new Date().toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Medications */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <Pill className="h-5 w-5 mr-2 text-blue-600" />
              Medications
            </h3>
            <Button variant="outline" onClick={addMedication}>
              <Plus className="h-4 w-4 mr-2" />
              Add Medication
            </Button>
          </div>
          
          <div className="space-y-4">
            {medications.map((medication, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-gray-900">Medication #{index + 1}</span>
                  {medications.length > 1 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeMedication(index)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Input
                      label="Medication Name *"
                      value={medication.name}
                      onChange={(e) => updateMedication(index, 'name', e.target.value)}
                      placeholder="e.g., Amoxicillin 500mg"
                    />
                  </div>
                  
                  <Input
                    label="Dosage"
                    value={medication.dosage}
                    onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                    placeholder="e.g., 1 tablet, 5ml"
                  />
                  
                  <Input
                    label="Frequency"
                    value={medication.frequency}
                    onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                    placeholder="e.g., 3 times daily, Every 8 hours"
                  />
                  
                  <Input
                    label="Duration"
                    value={medication.duration}
                    onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                    placeholder="e.g., 7 days, 2 weeks"
                  />
                  
                  <Input
                    label="Special Instructions"
                    value={medication.instructions}
                    onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                    placeholder="e.g., Take with food, Before meals"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* General Instructions */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            General Instructions
          </label>
          <textarea
            value={generalInstructions}
            onChange={(e) => setGeneralInstructions(e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="General care instructions, dietary recommendations, etc."
          />
        </div>

        {/* Follow-up */}
        <div>
          <Input
            label="Follow-up"
            value={followUp}
            onChange={(e) => setFollowUp(e.target.value)}
            placeholder="e.g., Return in 1 week if symptoms persist"
          />
        </div>

        {/* Preview */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h4 className="font-medium text-gray-900 mb-2">Prescription Preview</h4>
          <pre className="text-sm text-gray-700 whitespace-pre-wrap font-mono">
            {generatePrescriptionText() || 'Enter medication details to see preview...'}
          </pre>
        </div>

        {/* Actions */}
        <div className="flex justify-end space-x-3 pt-4 border-t">
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!isValid}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="h-4 w-4 mr-2" />
            Save Prescription
          </Button>
        </div>
      </div>
    </Modal>
  )
}