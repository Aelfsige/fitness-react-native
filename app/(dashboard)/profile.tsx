import { StyleSheet, Text, View, Pressable } from 'react-native'
import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { supabase } from '../../database/supabase'
import { styles, COLORS } from '../../components/Styles'
import { getAuthUser, getProfile } from '../../utils/functions'
import { Profile } from '../../utils/constants'

const profile = () => {
  const [email, setEmail] = useState('')
  const [profile, setProfile] = useState<Profile>()
  const [message, setMessage] = useState('')

  useEffect(() => {
    const init = async () => {
      const { userEmail, userId } = await getAuthUser()

      if (!userEmail || !userId) {
        setMessage('Failed to retrieve user information')
        return
      }

      setEmail(userEmail)

      const { data, error } = await getProfile()

      if (error) {
        setMessage(error.message)
        return
      }

      if (data) setProfile(data)
    }

    init()
  }, [])

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    router.push('/')
  }

  return (
    <View style={styles.screen}>
      {!!profile && (
        <>
          <Text style={styles.title}>{profile.username}</Text>
          <Text style={styles.subtitle}>{email}</Text>
          <Text style={{ color: COLORS.text }}>{profile.height_cm} cm</Text>
          <Text style={{ color: COLORS.text }}>{profile.weight_kg} kg</Text>
          <Pressable style={styles.primaryButton} onPress={handleSignOut}>
            <Text style={styles.primaryButtonText}>Sign out</Text>
          </Pressable>
          {message && <Text style={{ color: COLORS.text }}>{message}</Text>}
        </>
      )
    }
    </View>
  )
}

export default profile