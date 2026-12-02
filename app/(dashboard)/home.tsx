import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native'
import { useEffect, useState } from 'react'
import { router } from 'expo-router'
import { COLORS, styles } from '../../components/Styles'
import { Plan } from '../../utils/constants'
import { getPrivatePlan, getSavedPlan } from '../../utils/functions'
import { Ionicons } from '@expo/vector-icons'

const Home = () => {
  const [savedPlans, setSavedPlans] = useState<Plan[]>([])
  const [privatePlans, setPrivatePlans] = useState<Plan[]>([])
  const [message, setMessage] = useState('')
  const [selectedPlan, setSelectedPlan] = useState('Saved')

  const filteredPlans =
    selectedPlan === 'Saved' ? savedPlans : privatePlans

  useEffect(() => {
    const init = async () => {
      const savedPlanList = await getSavedPlan()
      const privatePlanList = await getPrivatePlan()

      if (!savedPlanList || !privatePlanList) {
        setMessage('Failed to retrieve data')
        return
      }

      setSavedPlans(savedPlanList)
      setPrivatePlans(privatePlanList)
    }

    init()
  }, [])

  return (
    <ScrollView style={styles.screen}>
      <View>
        <Text style={styles.display}>Let's Do It!</Text>
      </View>
      <View style={styles.horizontalSpacer}></View>
      <View>
        <Text style={{ color: COLORS.textMuted }}>Recent Activity</Text>
        <Text>No activity yet.</Text>

        <Text style={{ color: COLORS.textMuted }}>My Plans</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8, marginVertical: 8 }}>
            {['Saved', 'Owned'].map((plan) => {
              const active = selectedPlan === plan;
              return (
                <Pressable
                  key={plan}
                  onPress={() => setSelectedPlan(plan)}
                  style={[styles.chip, active && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                >
                  <Text style={{ color: active ? '#fff' : COLORS.textMuted, fontWeight: '700' }}>{plan}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        {!!filteredPlans && 
              filteredPlans.map(plan => {
                return (
                  <Pressable 
                    key={plan.id}
                    onPress={() => router.push({ pathname: '/(plan)/plan/[id]', params: { id: plan.id } })} 
                    style={styles.card} 
                  >
                    <View style={styles.topRow}>
                      <Text style={styles.category}>{plan.category}</Text>
                      <Text style={styles.difficulty}>{plan.difficulty}</Text>
                    </View>

                    <Text style={styles.title}>{plan.title}</Text>

                    <View style={styles.metaRow}>
                      <Ionicons name='time-outline' size={14} color={COLORS.textMuted} />
                      <Text style={styles.metaText}>{plan.duration_weeks} weeks</Text>
                    </View>

                    <View style={styles.metaRow}>
                      <Ionicons name='person-outline' size={14} color={COLORS.textMuted} />
                      <Text style={styles.metaText}>{plan.creator}</Text>
                    </View>
                    {/* <Text>{plan.created_at}</Text> */}
                  </Pressable>
                )
              })    
            }

        {!!message && <Text>{message}</Text>}
      </View>
    </ScrollView>
  )
}

export default Home