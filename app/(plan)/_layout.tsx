import { Stack } from 'expo-router'
import { COLORS, styles } from '../../components/Styles'

const _layout = () => {

  return (
    <Stack>
      <Stack.Screen name='plan' options={{ 
        title: 'Go back', 
        headerStyle: { backgroundColor: COLORS.surface },
        headerTintColor: COLORS.text
        }} />
    </Stack>
  )
}

export default _layout