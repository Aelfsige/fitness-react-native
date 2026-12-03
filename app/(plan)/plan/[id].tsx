import { View, Text, ScrollView, Pressable } from 'react-native'
import { useEffect, useState } from "react";
import { supabase } from "../../../database/supabase";
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Day, DAYS, PlanExercise, Equipment } from '../../../utils/constants';
import { getAuthUser, getEquipments, getPlanExercises, savePlan, unsavePlan } from '../../../utils/functions';
import { styles, COLORS } from '../../../components/Styles';
import { Ionicons } from '@expo/vector-icons';
import { Dropdown } from 'react-native-element-dropdown';

const plan = () => {
    const { id } = useLocalSearchParams<{ id: string }>()
    const planId = Number.parseInt(id)

    const [planExercises, setPlanExercises] = useState<PlanExercise[]>([])
    const [title, setTitle] = useState('')
    const [message, setMessage] = useState('')

    const [completedSets, setCompletedSets] = useState<Record<string, boolean>>({});
    const [restSecondsLeft, setRestSecondsLeft] = useState<number>(0);
    const [selectedDay, setSelectedDay] = useState<number | null>(null) // null = all days

    const [equipments, setEquipments] = useState<Equipment[]>([])
    // plan_exercises.id -> id of the equipment used instead of the planned one.
    // No entry means "use the planned equipment". Read this when logging the workout.
    const [substitutes, setSubstitutes] = useState<Record<number, number>>({})

    // For UI-exclusive interaction
    const [saved, setSaved] = useState(false)
    const [saving, setSaving] = useState(false)

    // For checking if the plan is already saved
    const [isNotOwner, setIsNotOwner] = useState(false)
    const [isSaved, setIsSaved] = useState(false)

    // Days that actually have exercises, in week order (1 = Sunday ... 7 = Saturday)
    const availableDays = [...new Set(planExercises.map((ex) => ex.day_of_week))].sort((a, b) => a - b);

    const filteredExercises = selectedDay === null ? planExercises : planExercises.filter((ex) => ex.day_of_week === selectedDay);

    const totalSets = planExercises.reduce((acc, ex) => acc + ex.sets, 0);
    const doneSets = Object.values(completedSets).filter(Boolean).length;

    useEffect(() => {
        const getTitle = async () => {
            const { data, error } = await supabase
                .from('plans')
                .select('title')
                .eq('id', planId)
                .single()
            
            if (error) setMessage(error.message)
            if (data) setTitle(data.title)
        }

        const checkPlanOwnership = async () => {
            const { userId } = await getAuthUser()

            const { data, error } = await supabase
                .from('plans')
                .select('creator_id')
                .eq('id', planId)
                .single()
            
            if (error) setMessage(error.message)
            if (data) setIsNotOwner(data.creator_id !== userId)
        }

        const checkIfSaved = async () => {
            const { data, error } = await supabase
                .from('saved_plans')
                .select('plan_id')
                .eq('plan_id', planId)
                .single()
            
            if (error) setMessage(error.message)
            if (data) setIsSaved(data.plan_id === planId)
        }

        const init = async () => {
            const data: PlanExercise[] = await getPlanExercises(planId)

            if (!data) {
                setMessage('Failed to retrieve data')
                return
            }

            setPlanExercises(data)

            getTitle()
            checkPlanOwnership()
            checkIfSaved()

            const { data: getEquipmentData } = await getEquipments()

            if (getEquipmentData) setEquipments(getEquipmentData)
        }

        init()
    }, [])

    useEffect(() => {
        if (restSecondsLeft <= 0) return;

        const timer = setInterval(() => {
            setRestSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
        }, 1000);
        
        return () => clearInterval(timer);
    }, [restSecondsLeft]);

    const toggleSet = (key: string, restDuration: number) => {
        setCompletedSets((prev) => {
        const nextState = !prev[key];
        if (nextState) {
            setRestSecondsLeft(restDuration);
        }
        return { ...prev, [key]: nextState };
        });
    };

    const chooseSubstitute = (planExerciseId: number, equipmentId: number) =>
        setSubstitutes((prev) => ({ ...prev, [planExerciseId]: equipmentId }));

    const usePlannedEquipment = (planExerciseId: number) =>
        setSubstitutes((prev) => {
        const { [planExerciseId]: _removed, ...rest } = prev;
            return rest;
        });

    const handleSave = async () => {
        if (saved || saving) return

        setSaving(true)
        setMessage('')

        const { error } = await savePlan(planId)

        setSaving(false)

        if (!error) {
            setSaved(true)
            setIsSaved(true)
            router.push('/home')
        } else if (error.code === '23505') {
            setSaved(true) // already in the user's saved plans
            setIsSaved(true)
            router.push('/home')
        } else {
            setMessage(error.message)
        }

    }

    const handleUnsave = async () => {
        const { error } = await unsavePlan(planId)

        if (!error) {
            setSaved(false)
            setIsSaved(false)
            router.push('/home')
        } else {
            setMessage(error.message)
        }
    }
 
    const renderEquipment = (exercise: PlanExercise) => {
        const substitute = equipments.find((e) => e.id === substitutes[exercise.id]);
    
        return (
            <View style={{ marginBottom: 12 }}>
                <View style={styles.metaRow}>
                <Ionicons name="barbell" size={14} color={substitute ? COLORS.primary : COLORS.textMuted} />
                <Text style={[styles.metaText, substitute && { color: COLORS.primary }]}>
                    {substitute ? `${substitute.name} instead of ${exercise.equipment}` : exercise.equipment}
                </Text>
                </View>
        
                {equipments.length > 0 && (
                <Dropdown
                    style={[styles.input, { marginTop: 8 }]}
                    selectedTextStyle={{ color: COLORS.text }}
                    placeholderStyle={{ color: COLORS.textMuted }}
                    data={equipments
                    .filter((e) => e.name !== exercise.equipment)
                    .map((e) => ({ label: e.name, value: e.id }))}
                    maxHeight={300}
                    labelField="label"
                    valueField="value"
                    placeholder="Substitute equipment"
                    value={substitute?.id ?? null}
                    onChange={(item) => chooseSubstitute(exercise.id, item.value)}
                />
                )}
        
                {!!substitute && (
                <Pressable onPress={() => usePlannedEquipment(exercise.id)}>
                    <Text style={{ color: COLORS.textMuted, textDecorationLine: 'underline' }}>
                    Use planned equipment
                    </Text>
                </Pressable>
                )}
            </View>
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: COLORS.bg,}}>
            <Stack.Screen 
                options={{
                    title: title,
                    headerStyle: { backgroundColor: COLORS.surfaceElevated },
                    headerTintColor: COLORS.text,
                    headerRight: isNotOwner ?
                        ({ tintColor }) => (
                            <Pressable onPress={isSaved ? handleUnsave : handleSave} disabled={saved || saving} hitSlop={10} style={{ marginRight: 20 }}>
                                <Ionicons
                                    name={saved || isSaved ? 'bookmark' : 'bookmark-outline'}
                                    size={22}
                                    color={saved || isSaved ? COLORS.primary : typeof tintColor === 'string' ? tintColor : COLORS.text}
                                />
                            </Pressable>
                        ) :
                        () => {}
                }}
            />

            {restSecondsLeft > 0 && (
                <View style={styles.timerBanner}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Ionicons name="timer" size={22} color="#fff" />
                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>
                    Rest Timer: {restSecondsLeft}s
                    </Text>
                </View>
                <Pressable onPress={() => setRestSecondsLeft(0)}>
                    <Text style={{ color: '#fff', fontWeight: '700', textDecorationLine: 'underline' }}>Skip</Text>
                </Pressable>
                </View>
            )}

            <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
                <Text style={styles.title}>{title}</Text>
                <Text style={[styles.subtitle, { marginBottom: 16 }]}>
                Progress: {doneSets} / {totalSets} sets completed
                </Text>

                {availableDays.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
                    {[null, ...availableDays].map((day) => {
                        const active = selectedDay === day;
                        const label = day === null ? 'All' : DAYS[day - 1];
                        return (
                        <Pressable
                            key={label}
                            onPress={() => setSelectedDay(day)}
                            style={[styles.chip, active && { backgroundColor: COLORS.primary, borderColor: COLORS.primary }]}
                        >
                            <Text style={{ color: active ? '#fff' : COLORS.textMuted, fontWeight: '700' }}>{label}</Text>
                        </Pressable>
                        );
                    })}
                    </View>
                </ScrollView>
                )}

                {filteredExercises.map((ex) => (
                <View key={ex.id} style={styles.card}>
                    <View style={styles.rowBetween}>
                    <Text style={styles.title}>{ex.exercise}</Text>
                    <Text style={styles.muscleTag}>{ex.primary_muscle_group}</Text>
                    </View>
                    <View style={[styles.metaRow, { marginVertical: 4 }]}>
                        <Ionicons name='time' size={16} color={COLORS.textMuted} />
                        <Text style={styles.subtitle}>
                            {ex.sets} set/s x {ex.reps} reps • {ex.rest}s rest
                        </Text>
                    </View>
                    <View style={[styles.metaRow, { marginVertical: 4 }]}>
                        <Ionicons name='barbell' size={16} color={COLORS.textMuted} />
                        <Text style={styles.subtitle}>
                            {ex.equipment}
                        </Text>
                    </View>

                    {renderEquipment(ex)}

                    <View style={styles.setsRow}>
                    {Array.from({ length: ex.sets }).map((_, idx) => {
                        const key = `${ex.id}-${idx}`;
                        const checked = !!completedSets[key];
                        return (
                        <Pressable
                            key={key}
                            onPress={() => toggleSet(key, ex.rest)}
                            style={[styles.setPill, checked && styles.setPillDone]}
                        >
                            <Ionicons
                            name={checked ? 'checkmark-circle' : 'ellipse-outline'}
                            size={18}
                            color={checked ? '#fff' : COLORS.textMuted}
                            />
                            <Text style={{ color: checked ? '#fff' : COLORS.text, fontWeight: '700' }}>
                            Set {idx + 1}
                            </Text>
                        </Pressable>
                        );
                    })}
                    </View>
                </View>
                ))}

                <Pressable style={[styles.primaryButton, { marginTop: 8 }]} onPress={() => {}}>
                <Ionicons name="trophy" size={20} color="#fff" />
                <Text style={styles.primaryButtonText}>Finish & Log Workout</Text>
                </Pressable>
            </ScrollView>
        </View>
    )
}

export default plan