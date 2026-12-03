import { StyleSheet, Text, View, Pressable } from 'react-native'
import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { supabase } from '../../database/supabase'
import { styles, COLORS } from '../../components/Styles'
import { getAuthUser, getProfile } from '../../utils/functions'
import { Profile } from '../../utils/constants'
import { Ionicons } from '@expo/vector-icons'

const profile = () => {
  const [email, setEmail] = useState('')
  const [profile, setProfile] = useState<Profile>()
  const [bmi, setBMI] = useState('--')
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

      if (data) {
        setProfile(data)
        const w = data.weight_kg
        const h = data.height_cm
        
        if (w > 0 && h > 0) setBMI((w / (h * h)).toFixed(1))
      }
    }

    init()
  }, [])

  const handleSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    router.push('/login')
  }

  return (
    <View style={styles.screen}>
      {!!profile && (
        <>
          <View style={{ alignItems: 'center', marginBottom: 8 }}>
            <Ionicons name='person' size={50} style={[styles.card, { borderRadius: '100%' }]} color={COLORS.text} />
            <Text style={styles.title}>{profile.username}</Text>
            <Text style={[styles.subtitle, { marginTop: 8 }]}>{email}</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Body Metrics & BMI</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Weight (kg)</Text>
                <Text style={styles.input}>{profile.weight_kg}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Height (cm)</Text>
                <Text style={styles.input}>{profile.height_cm}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>Calculated BMI</Text>
                <Text style={styles.input}>
                  {((profile.weight_kg / (profile.height_cm * profile.height_cm) * 10000)).toFixed(1)}
                </Text>
              </View>
            </View>
          </View>

          <Pressable style={[styles.primaryButton, { marginTop: 10 }]} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.primaryButtonText}>Sign Out</Text>
          </Pressable>

          {message && <Text style={{ color: COLORS.text }}>{message}</Text>}
        </>
      )
    }
    </View>
  )
}

export default profile