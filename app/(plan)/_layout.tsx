import { Stack } from 'expo-router'

const _layout = () => {
  return (
    <Stack>
      <Stack.Screen name='plan/[id]' />
    </Stack>
  )
}

export default _layout
