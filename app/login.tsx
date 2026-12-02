import { View, Text, TextInput, Pressable } from 'react-native'
import { useEffect, useState } from 'react'
import { Link, router } from 'expo-router'
import { styles, COLORS } from '../components/Styles'
import { supabase } from '../database/supabase'
import { signIn } from '../utils/functions'

const login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')

    const handleSubmit = async () => {
        setMessage('')

        // Uncomment for the final results
        // if (!email || !password) {
        //     setMessage('Please fill up the missing fields.')
        //     return
        // }

        const { data, error } = await signIn('jane.doe@gmail.com', '12345678') // for testing

        if (error) {
            setMessage(error.message)
            setEmail('')
            setPassword('')
            return
        }

        if (data) {
            setMessage('User account confirmed')
            router.push('/home')
        }
    }

    // for testing
    useEffect(() => {
        handleSubmit()
    }, [])
    // ---

    return (
        <View style={[styles.center, {backgroundColor: COLORS.bg}]}>
            <Text style={styles.display}>Login</Text>
            <View style={{ width: '100%', paddingBottom: 12 }}>
                <Text style={styles.subtitle}>Email</Text>
                <TextInput
                    onChangeText={setEmail}
                    value={email}
                    placeholder='johndoe@email.com'
                    placeholderTextColor={'#aaa'}
                    style={styles.input}
                    keyboardType='email-address'
                    autoCapitalize='none'
                />
            </View>
            <View style={{ width: '100%' }}>
                <Text style={styles.subtitle}>Password</Text>
                <TextInput
                    onChangeText={setPassword}
                    value={password}
                    style={styles.input}
                    secureTextEntry={true}
                />
            </View>
            <Pressable style={styles.primaryButton} onPress={handleSubmit}>
                <Text style={{ textAlign: 'center', color: '#fff' }}>Submit</Text>
            </Pressable>
            <View  style={{ width: '100%', flexDirection: 'row' }}>
                <Text style={styles.subtitle}>No account yet? </Text>
                <Link href="/register" style={{ color: COLORS.text, textDecorationLine: 'underline' }}>Register now</Link>
            </View>
            {!!message && <Text style={{ color: COLORS.text }}>{message}</Text>}
        </View>
    )
}

export default login