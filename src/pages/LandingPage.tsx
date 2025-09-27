import { motion } from 'framer-motion'
import { Heart, Shield, Users, FileText, ArrowRight, Check } from 'lucide-react'
import Button from '../components/ui/Button'
import Card from '../components/ui/Card'

interface LandingPageProps {
  onGetStarted: () => void
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const features = [
    {
      icon: Shield,
      title: 'Secure & Private',
      description: 'Bank-level encryption ensures your medical data stays protected and confidential.',
    },
    {
      icon: Users,
      title: 'Doctor Collaboration',
      description: 'Grant controlled access to your healthcare providers for seamless care coordination.',
    },
    {
      icon: FileText,
      title: 'Digital Records',
      description: 'Store, organize, and access all your medical documents in one secure location.',
    },
  ]

  const benefits = [
    'Centralized medical record storage',
    'Secure file sharing with healthcare providers',
    'Real-time prescription management',
    'HIPAA-compliant data protection',
    'Mobile and desktop access',
    '24/7 availability for emergencies',
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
      {/* Header */}
      <motion.header
        className="bg-white shadow-sm"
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
            <Button onClick={onGetStarted}>
              Get Started
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
              Your Health Records,
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-teal-600">
                {' '}Simplified
              </span>
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
              MedChain is the secure, centralized platform that puts you in control of your healthcare data. 
              Share records with doctors, track prescriptions, and manage your health journey with confidence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                onClick={onGetStarted}
                className="flex items-center space-x-2"
              >
                <span>Start Your Health Journey</span>
                <ArrowRight className="h-5 w-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="flex items-center space-x-2"
              >
                <span>Watch Demo</span>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose MedChain?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Built for patients and healthcare providers who value security, accessibility, and seamless collaboration.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                >
                  <Card className="p-8 text-center h-full">
                    <motion.div
                      className="inline-flex p-4 bg-blue-100 rounded-2xl mb-6"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Icon className="h-8 w-8 text-blue-600" />
                    </motion.div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">
                      {feature.description}
                    </p>
                  </Card>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-16 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                Everything you need for better healthcare management
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                From secure storage to seamless sharing, MedChain provides all the tools you need 
                to take control of your health information.
              </p>
              <Button
                size="lg"
                onClick={onGetStarted}
                className="flex items-center space-x-2"
              >
                <span>Get Started Free</span>
                <ArrowRight className="h-5 w-5" />
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card className="p-8">
                <h3 className="text-xl font-semibold text-gray-900 mb-6">
                  Platform Benefits
                </h3>
                <div className="space-y-4">
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={benefit}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: 0.6 + index * 0.1 }}
                      className="flex items-center space-x-3"
                    >
                      <div className="flex-shrink-0 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                        <Check className="h-3 w-3 text-green-600" />
                      </div>
                      <span className="text-gray-700">{benefit}</span>
                    </motion.div>
                  ))}
                </div>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Ready to transform your healthcare experience?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of patients and healthcare providers who trust MedChain 
            with their most important health information.
          </p>
          <Button
            size="lg"
            onClick={onGetStarted}
            className="flex items-center space-x-2 mx-auto"
          >
            <span>Start Free Today</span>
            <ArrowRight className="h-5 w-5" />
          </Button>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Heart className="h-6 w-6 text-blue-400" />
            <span className="text-xl font-bold">MedChain</span>
          </div>
          <p className="text-gray-400">
            Secure healthcare records for a connected world.
          </p>
          <div className="mt-8 pt-8 border-t border-gray-800">
            <p className="text-gray-500 text-sm">
              © 2024 MedChain. All rights reserved. Built with care for your health.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}