import type { PostgrestError } from '@supabase/supabase-js'
import { supabase } from '../database/supabase'
import {
    ActionResult,
    CATEGORY,
    DIFFICULTY,
    NewPlan,
    NewPlanExercise,
    Plan,
    PlanExercise,
    Profile,
} from './constants'

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const fail = (message: string, code?: string): ActionResult<never> => ({
    data: null,
    error: { message, code },
})

const failFrom = (error: PostgrestError): ActionResult<never> => fail(error.message, error.code)

const isPositiveInt = (n: number) => Number.isInteger(n) && n > 0

const validatePlan = (plan: NewPlan): string | null => {
    if (!plan.title.trim()) return 'Plan title is required.'
    if (!isPositiveInt(plan.duration_weeks)) return 'Duration must be a whole number of weeks greater than 0.'
    if (!DIFFICULTY.includes(plan.difficulty)) return 'Invalid difficulty.'
    if (!CATEGORY.includes(plan.category)) return 'Invalid category.'
    return null
}

const validateExercises = (exercises: NewPlanExercise[]): string | null => {
    if (exercises.length === 0) return 'Add at least one exercise to the plan.'

    for (const [i, ex] of exercises.entries()) {
        const label = `Exercise ${i + 1}`
        if (!isPositiveInt(ex.exercise_id)) return `${label}: choose an exercise.`
        if (!isPositiveInt(ex.exercise_id)) return `${label}: choose an equipment`
        if (!Number.isInteger(ex.day_of_week) || ex.day_of_week < 1 || ex.day_of_week > 7) {
            return `${label}: choose a day.`
        }
        if (!isPositiveInt(ex.sets)) return `${label}: sets must be greater than 0.`
        if (!isPositiveInt(ex.reps)) return `${label}: reps must be greater than 0.`
        if (!Number.isInteger(ex.rest) || ex.rest < 0) return `${label}: rest can't be negative.`
    }

    return null
}

// Strips UI-only fields (e.g. `name`) and assigns sort_order from list position.
const toPlanExercisePayload = (exercises: NewPlanExercise[]) =>
    exercises.map((ex, i) => ({
        exercise_id: ex.exercise_id,
        equipment_id: ex.equipment_id,
        day_of_week: ex.day_of_week,
        sort_order: i + 1,
        sets: ex.sets,
        reps: ex.reps,
        rest: ex.rest,
    }))

// ─────────────────────────────────────────────────────────────
// Authentication
// ─────────────────────────────────────────────────────────────
export const signIn = async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
    })
}

export const signUp = async (email: string, password: string) => {
    return await supabase.auth.signUp({
        email: email.trim(),
        password,
    })
}

// ─────────────────────────────────────────────────────────────
// User
// ─────────────────────────────────────────────────────────────
export const getAuthUser = async () => {
    const { data, error } = await supabase.auth.getUser()

    if (error) throw error

    return { userEmail: data.user.email, userId: data.user.id }
}

export const getUser = async (userId: string) => {
    // Call getAuthUser() first to get the id of the signed-in user.
    return await supabase
        .from('users')
        .select('username, created_at')
        .eq('id', userId)
        .single()
}

export const getProfile = async () => {
    return await supabase
        .rpc('get_my_profile')
        .single()
        .overrideTypes<Profile, { merge: false }>()
}

// ─────────────────────────────────────────────────────────────
// Home
// ─────────────────────────────────────────────────────────────
export const getSavedPlan = async (): Promise<Plan[]> => {
    const { data, error } = await supabase
        .from('vw_plans')
        .select('*')
        .eq('is_saved', true)

    if (error) throw error

    return data.map(row => ({
        id: row.id,
        creator: row.creator,
        title: row.title,
        difficulty: row.difficulty,
        duration_weeks: row.duration_weeks,
        created_at: row.created_at,
        category: row.category
    }))
}

export const getPrivatePlan = async (): Promise<Plan[]> => {
    const { data, error } = await supabase
        .from('vw_plans')
        .select('*')
        .eq('is_mine', true)
    
    if (error) throw error

    return data.map(row => ({
        id: row.id,
        creator: row.creator,
        title: row.title,
        difficulty: row.difficulty,
        duration_weeks: row.duration_weeks,
        created_at: row.created_at,
        category: row.category
    }))
}

// ─────────────────────────────────────────────────────────────
// Plans
// ─────────────────────────────────────────────────────────────
export const getPublicPlans = async (): Promise<Plan[]> => {
    const { data, error } = await supabase
        .from('vw_plans')
        .select('*')
        .eq('is_public', true)
        .overrideTypes<Plan[], { merge: false }>()

    if (error) throw error

    return data.map(row => ({
        id: row.id,
        title: row.title,
        creator: row.creator,
        difficulty: row.difficulty,
        duration_weeks: row.duration_weeks,
        created_at: row.created_at,
        category: row.category
    }))
}

export const getPlanExercises = async (planId: number): Promise<PlanExercise[]> => {
    if (!Number.isInteger(planId)) throw new Error('getPlanExercises: invalid plan id')

    const { data, error } = await supabase
        .rpc('get_plan_exercises', { p_plan_id: planId })

    if (error) throw error

    return data.map((row: PlanExercise) => ({
        id: row.id,
        exercise: row.exercise,
        equipment: row.equipment,
        primary_muscle_group: row.primary_muscle_group,
        sets: row.sets,
        reps: row.reps,
        rest: row.rest,
        day_of_week: row.day_of_week,
    }))
}

// ─────────────────────────────────────────────────────────────
// Create
// ─────────────────────────────────────────────────────────────

// Inserts a plan on its own. Prefer createPlanWithExercises() when saving
// from the create screen, so a failure can't leave an empty plan behind.
export const getExercises = async () => {
    return await supabase
        .from('exercises')
        .select('*')
}

export const getEquipments = async () => {
    return await supabase
        .from('equipments')
        .select('*')
}

// Adds a plan to the signed-in user's saved plans.
// Needs UNIQUE (user_id, plan_id) on saved_plans: saving twice then fails with code 23505.
export const savePlan = async (planId: number): Promise<ActionResult<number>> => {
    if (!isPositiveInt(planId)) return fail('Invalid plan.')
 
    const { userId } = await getAuthUser()
 
    const { error } = await supabase
        .from('saved_plans')
        .insert({ user_id: userId, plan_id: planId })
 
    if (error?.code === '23505') return fail('You already saved this plan.', error.code)
    if (error) return failFrom(error)
 
    return { data: planId, error: null }
}

export const unsavePlan = async (planId: number): Promise<ActionResult<number>> => {
    if (!isPositiveInt(planId)) return fail('Invalid plan.')
 
    const { userId } = await getAuthUser()
 
    const { error, count } = await supabase
        .from('saved_plans')
        .delete({ count: 'exact' })
        .eq('user_id', userId)
        .eq('plan_id', planId)
 
    if (error) return failFrom(error)
 
    return { data: count ?? 0, error: null }
}

export const createPlan = async (newPlan: NewPlan): Promise<ActionResult<{ id: number }>> => {
    const invalid = validatePlan(newPlan)
    if (invalid) return fail(invalid)

    const { data, error } = await supabase
        .from('plans')
        .insert({ ...newPlan, title: newPlan.title.trim() })
        .select('id')
        .single()

    if (error) return failFrom(error)

    return { data, error: null }
}

// Adds exercises to an existing plan owned by the signed-in user.
// Returns the number of rows inserted.
export const createPlanExercises = async (
    planId: number,
    exercises: NewPlanExercise[]
): Promise<ActionResult<number>> => {
    if (!isPositiveInt(planId)) return fail('Invalid plan.')

    const invalid = validateExercises(exercises)
    if (invalid) return fail(invalid)

    const rows = toPlanExercisePayload(exercises).map(ex => ({ ...ex, plan_id: planId }))

    const { error } = await supabase.from('plan_exercises').insert(rows)

    if (error) return failFrom(error)

    return { data: rows.length, error: null }
}

// Creates a plan and all of its exercises in one transaction through the
// create_plan_with_exercises database function (database/create_plan_with_exercises.sql).
// Either everything is saved or nothing is. Returns the new plan id.
export const createPlanWithExercises = async (
    newPlan: NewPlan,
    exercises: NewPlanExercise[]
): Promise<ActionResult<number>> => {
    const invalid = validatePlan(newPlan) ?? validateExercises(exercises)
    if (invalid) return fail(invalid)

    const { data, error } = await supabase.rpc('create_plan_with_exercises', {
        p_plan: { ...newPlan, title: newPlan.title.trim() },
        p_exercises: toPlanExercisePayload(exercises),
    })

    if (error) return failFrom(error)

    return { data: data as number, error: null }
}