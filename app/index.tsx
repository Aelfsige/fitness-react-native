import { View, Text, Pressable, StyleSheet, Image } from 'react-native'
import { styles, COLORS } from '../components/Styles'
import { Link } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'

export default function index() {
    return(
        <View style={[styles.screen, { padding: 0, }]}>
            <LinearGradient 
                colors={[COLORS.primary, '#000', '#000']}
                style={localStyles.background}
            />
            <View style={localStyles.bottom}>
                <View style={styles.center}>
                    <Image source={require('../assets/pace-horizontal-white.svg')} style={localStyles.logo}  />
                    {/* <Text style={[styles.title, { fontWeight: 'bold'}]}>PACE</Text> */}
                    <Text style={localStyles.tagLine}>Keep up the</Text>
                    <Text style={[localStyles.tagLine, localStyles.tagLineColor]}>good work</Text>
                </View>
                <Link href='/login' style={[styles.primaryButton, styles.primaryButtonText]}>Login</Link>
                <Link href='/register' style={[styles.primaryButton, styles.primaryButtonText]}>Register</Link>
            </View>
        </View>
    )
}

const localStyles = StyleSheet.create({
    bottom: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        padding: 12
    },
    tagLine: {
        fontSize: 40,
        color: COLORS.text,
        textAlign: 'center'
    },
    tagLineColor: {
        color: COLORS.primary
    },
    background: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        height: '100%'
    },
    logo: {
        width: '40%',
        height: 50
    }
})