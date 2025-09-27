import { useState } from 'react'
import { motion } from 'framer-motion'
import { Upload, File, X } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import Button from '../ui/Button'
import Modal from '../ui/Modal'
import Input from '../ui/Input'

interface FileUploadProps {
  patientId: string
  onUploadComplete: (fileUrl: string, fileName: string) => void
}

export default function FileUpload({ patientId, onUploadComplete }: FileUploadProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [recordData, setRecordData] = useState({
    title: '',
    description: '',
    recordType: 'prescription' as const,
  })

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0])
    }
  }

  const handleUpload = async () => {
    if (!selectedFile) return

    setUploading(true)
    try {
      const fileExt = selectedFile.name.split('.').pop()
      const fileName = `${Date.now()}.${fileExt}`
      const filePath = `medical-records/${patientId}/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('medical-files')
        .upload(filePath, selectedFile)

      if (uploadError) throw uploadError

      const { data } = supabase.storage
        .from('medical-files')
        .getPublicUrl(filePath)

      onUploadComplete(data.publicUrl, selectedFile.name)
      setIsOpen(false)
      setSelectedFile(null)
      setRecordData({ title: '', description: '', recordType: 'prescription' })
    } catch (error) {
      console.error('Error uploading file:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="flex items-center space-x-2"
      >
        <Upload className="h-4 w-4" />
        <span>Upload Document</span>
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Upload Medical Document"
        maxWidth="max-w-lg"
      >
        <div className="space-y-4">
          <Input
            label="Document Title"
            value={recordData.title}
            onChange={(e) => setRecordData(prev => ({ ...prev, title: e.target.value }))}
            placeholder="e.g., Lab Results - Blood Test"
            required
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Record Type
            </label>
            <select
              value={recordData.recordType}
              onChange={(e) => setRecordData(prev => ({ ...prev, recordType: e.target.value as any }))}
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
              value={recordData.description}
              onChange={(e) => setRecordData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Additional notes or description..."
            />
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            {!selectedFile ? (
              <div className="text-center">
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <div className="mt-4">
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <span className="mt-2 block text-sm font-medium text-gray-900">
                      Click to upload or drag and drop
                    </span>
                    <span className="block text-xs text-gray-500 mt-1">
                      PDF, DOC, DOCX, JPG, PNG up to 10MB
                    </span>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    className="sr-only"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileSelect}
                  />
                </div>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-between p-3 bg-blue-50 rounded-lg"
              >
                <div className="flex items-center space-x-3">
                  <File className="h-8 w-8 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{selectedFile.name}</p>
                    <p className="text-xs text-gray-500">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedFile(null)}
                  className="p-1 text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </motion.div>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || !recordData.title}
              isLoading={uploading}
              className="flex-1"
            >
              Upload Document
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}