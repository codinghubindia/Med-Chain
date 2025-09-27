import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { supabase, UserProfile } from '../lib/supabase'

export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    let profileFetchInProgress = false

    const fetchProfile = async (userId: string) => {
      if (profileFetchInProgress || !mounted) return
      profileFetchInProgress = true
      
      try {
        // Use single() instead of maybeSingle() for better performance when we expect the profile to exist
        const { data, error } = await supabase
          .from('user_profiles')
          .select('id, role, full_name, email') // Only fetch essential fields for faster loading
          .eq('id', userId)
          .single()

        if (!mounted) return

        if (error) {
          if (error.code === 'PGRST116') {
            // No profile found - normal for new users
            setProfile(null)
          } else if (error.code === 'PGRST301' || error.code === '42501') {
            setProfile(null)
          } else {
            setProfile(null)
          }
        } else {
          setProfile(data as UserProfile)
        }
      } catch (error: any) {
        if (mounted) setProfile(null)
      } finally {
        profileFetchInProgress = false
        if (mounted) setLoading(false)
      }
    }

    const initAuth = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (!mounted) return
        
        if (error) {
          setLoading(false)
          return
        }
        
        const currentUser = session?.user ?? null
        setUser(currentUser)
        
        if (currentUser) {
          // Fetch profile immediately for logged-in users
          fetchProfile(currentUser.id)
        } else {
          setLoading(false)
        }
      } catch (error) {
        if (mounted) setLoading(false)
      }
    }

    initAuth()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return
        
        const currentUser = session?.user ?? null
        
        if (currentUser && event === 'SIGNED_IN') {
          setUser(currentUser)
          // Only fetch profile on actual sign-in events, not during initialization
          if (!profile) {
            fetchProfile(currentUser.id)
          } else {
            setLoading(false)
          }
        } else if (event === 'SIGNED_OUT') {
          setUser(null)
          setProfile(null)
          setLoading(false)
        }
        // Ignore other events like TOKEN_REFRESHED, INITIAL_SESSION to avoid duplicate fetches
      }
    )

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, []) // Empty dependency array to run only once

  const signUp = async (email: string, password: string, userData: Partial<UserProfile>) => {
    try {
      setLoading(true)
      
      // First, try to sign up the user
      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            full_name: userData.full_name,
            role: userData.role
          }
        }
      })
      
      if (error) throw error

      // Since email verification is disabled, we should have a session
      if (data.user && data.session) {
        
        try {
          const { data: profileData, error: profileError } = await supabase
            .from('user_profiles')
            .insert({
              id: data.user.id,
              email: data.user.email || email,
              ...userData,
            })
            .select()
            .single()

          if (profileError) {
            throw profileError // Fail signup if profile creation fails
          } else {
            setProfile(profileData)
            setUser(data.user)
            setLoading(false) // Explicitly set loading to false after successful signup
          }
        } catch (profileError) {
          // Clean up the auth user if profile creation fails
          await supabase.auth.signOut()
          throw profileError
        }
      }

      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }

  const signIn = async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password })
  }

  const signOut = async () => {
    return await supabase.auth.signOut()
  }

  const createProfile = async (userData: Partial<UserProfile>) => {
    if (!user) return { data: null, error: 'No user' }
    
    try {
      // First check if profile already exists
      const { data: existingProfile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()
      
      if (existingProfile) {
        const { data, error } = await supabase
          .from('user_profiles')
          .update(userData)
          .eq('id', user.id)
          .select()
          .single()
        
        if (error) throw error
        setProfile(data)
        return { data, error: null }
      }
      
      // Create new profile if it doesn't exist
      const { data, error } = await supabase
        .from('user_profiles')
        .insert({
          id: user.id,
          email: user.email || '',
          ...userData,
        })
        .select()
        .single()

      if (error) {
        // Handle duplicate key error gracefully
        if (error.code === '23505') {
          const { data: existingData } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', user.id)
            .single()
          
          if (existingData) {
            setProfile(existingData)
            return { data: existingData, error: null }
          }
        }
        throw error
      }
      
      setProfile(data)
      return { data, error: null }
    } catch (error: any) {
      return { data: null, error }
    }
  }

  return { user, profile, loading, signUp, signIn, signOut, createProfile }
}