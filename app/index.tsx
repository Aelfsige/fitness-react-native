import { View, Text, Pressable, StyleSheet, Image, Platform, Dimensions } from 'react-native'
import { styles, COLORS } from '../components/Styles'
import { Link } from 'expo-router'
import { LinearGradient } from 'expo-linear-gradient'
import Login from './login'
import { Ionicons } from '@expo/vector-icons'

export default function index() {
    return(
        <View style={[styles.screen, { padding: 0, }]}>
            <LinearGradient 
                colors={['#000', COLORS.primaryDark, '#000']}
                style={styles.background}
            />
            {Platform.OS === 'android' || Dimensions.get('window').width <= 600 ? 
                <>
                    <View style={localStyles.center}>
                        <Image 
                            source={require('../assets/pace-horizontal-white.svg')}
                            style={[styles.logoIcon, {resizeMode: 'contain'}]}
                        />
                    </View>
                    <View style={localStyles.bottom}>
                        <View style={styles.center}>
                            <Text style={localStyles.tagLine}>Keep up the</Text>
                            <Text style={[localStyles.tagLine, localStyles.tagLineColor]}>good work</Text>
                        </View>
                        <Link href='/login' style={[styles.primaryButton, styles.primaryButtonText]}>Login</Link>
                        <Link href='/register' style={[styles.primaryButton, styles.primaryButtonText]}>Register</Link>
                    </View>
                </>
                :
                <View style={webStyles.container}>
                    <View style={webStyles.leftSide}>
                        <View style={styles.center}>
                            <Image 
                                source={require('../assets/pace-horizontal-white.svg')}
                                style={[styles.logoIcon, {resizeMode: 'contain'}]}
                            />
                            <Text style={localStyles.tagLine}>Keep up the</Text>
                            <Text style={[localStyles.tagLine, localStyles.tagLineColor]}>good work</Text>
                        </View>
                    </View>
                    <View style={[webStyles.rightSide, webStyles.center]}>
                        <View style={{ width: '50%' }}>
                            <Text style={styles.title}>Make progress your routine.</Text>
                            <View style={{ height: 10 }} />
                            <Text style={{ color: COLORS.text }}>
                                Create workout plans, discover community routines
                                and stay focused through every session.
                            </Text>
                            <Text style={webStyles.checklist}>✓ Build and organize your workouts</Text>
                            <Text style={webStyles.checklist}>✓ Log sets with a live rest timer</Text>
                            <Text style={webStyles.checklist}>✓ Discover plans from your community</Text>
                            <Link href='/login' style={[styles.primaryButton, styles.primaryButtonText]}>Login</Link>
                            <Link href='/register' style={[styles.secondaryButton, styles.secondaryButtonText]}>Register</Link>
                        </View>
                    </View>
                </View>
            }
        </View>
    )
}

const webStyles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        height: '100%'
    },
    leftSide: {
        width: '50%',
        height: '100%'
    },
    rightSide: {
        width: '50%',
        height: '100%',
        backgroundColor: COLORS.bg
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center'
    },
    checklist: {
        color: COLORS.text,
        marginVertical: 8
    }
})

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
        textAlign: 'center',
        textShadowColor: '#000',
        textShadowRadius: 10
    },
    tagLineColor: {
        color: COLORS.primary,
    },
    logoWord: {
        width: 200,
        height: 30
    },
    center: {
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%',
        height: Dimensions.get('window').width <= 600 ? '90%' : '100%'
    }
})