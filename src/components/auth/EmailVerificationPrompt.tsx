import { motion } from 'framer-motion'
import { Mail, RefreshCw } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Card from '../ui/Card'
import Button from '../ui/Button'

export default function EmailVerificationPrompt() {
  const { user } = useAuth()

  const handleRefresh = () => {
    window.location.reload()
  }

  const handleResendEmail = async () => {
    // TODO: Implement resend verification email
    console.log('Resend verification email')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Card className="p-8 text-center">
          <motion.div
            className="inline-flex p-4 bg-blue-100 rounded-2xl mb-6"
            whileHover={{ scale: 1.05 }}
          >
            <Mail className="h-8 w-8 text-blue-600" />
          </motion.div>
          
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Verify Your Email
          </h1>
          
          <p className="text-gray-600 mb-6">
            We've sent a verification link to <strong>{user?.email}</strong>. 
            Please check your email and click the link to complete your registration.
          </p>
          
          <div className="space-y-3">
            <Button
              onClick={handleRefresh}
              className="w-full flex items-center justify-center space-x-2"
            >
              <RefreshCw className="h-4 w-4" />
              <span>I've Verified - Refresh</span>
            </Button>
            
            <Button
              variant="outline"
              onClick={handleResendEmail}
              className="w-full"
            >
              Resend Verification Email
            </Button>
          </div>
          
          <p className="text-xs text-gray-500 mt-4">
            Don't forget to check your spam folder if you don't see the email.
          </p>
        </Card>
      </motion.div>
    </div>
  )
}