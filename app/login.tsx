import { View, Text, TextInput, Pressable, Platform, StyleSheet, Image } from 'react-native'
import { useEffect, useState } from 'react'
import { LinearGradient } from 'expo-linear-gradient'
import { Link, router } from 'expo-router'
import { styles, COLORS } from '../components/Styles'
import { supabase } from '../database/supabase'
import { signIn } from '../utils/functions'

const Login = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')

    const handleSubmit = async () => {
        setMessage('')

        if (!email || !password) {
            setMessage('Please fill up the missing fields.')
            return
        }

        const { data, error } = await signIn(email, password)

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

    return (
        <View style={[styles.center, {backgroundColor: COLORS.bg}]}>
            <LinearGradient 
                colors={[COLORS.primaryDark, '#000']}
                style={styles.background}
            />
            <View style={styles.center}>
                <Image source={require('../assets/pace-horizontal-white.svg')} style={[styles.logoIcon, {resizeMode: 'contain'}]} />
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
        </View>
    )
}

export default Login