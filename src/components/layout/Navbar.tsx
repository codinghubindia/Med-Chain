import { useState } from 'react'
import { motion } from 'framer-motion'
import { Heart, LogOut, User, Settings } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import Button from '../ui/Button'
import ProfileSettings from '../profile/ProfileSettings'
import AccessRequestNotifications from '../notifications/AccessRequestNotifications'

export default function Navbar() {
  const { user, profile, signOut } = useAuth()
  const [showProfileSettings, setShowProfileSettings] = useState(false)

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <motion.nav
      className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-30"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <motion.div
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.5 }}
            >
              <Heart className="h-8 w-8 text-blue-600" />
            </motion.div>
            <span className="text-xl font-bold text-gray-900">MedChain</span>
          </div>

          {user && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <User className="h-5 w-5 text-gray-500" />
                <span className="text-sm text-gray-700">
                  {profile?.full_name || user.email}
                </span>
                <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full capitalize">
                  {profile?.role || 'User'}
                </span>
              </div>
              
              {/* Access Request Notifications for Patients */}
              <AccessRequestNotifications />
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowProfileSettings(true)}
                className="flex items-center space-x-1"
              >
                <Settings className="h-4 w-4" />
                <span>Settings</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="flex items-center space-x-1"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      <ProfileSettings
        isOpen={showProfileSettings}
        onClose={() => setShowProfileSettings(false)}
      />
    </motion.nav>
  )
}