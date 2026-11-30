// ─────────────────────────────────────────────────────────────
// Enums
// ─────────────────────────────────────────────────────────────
export const DIFFICULTY = ['EASY', 'MEDIUM', 'HARD'] as const
export const MUSCLES = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs', 'Full Body',
] as const
export const CATEGORY = ['Strength', 'Hypertrophy', 'Fat Loss', 'Endurance', 'General Fitness'] as const

// day_of_week in the database is 1-based starting on Sunday:
// 1 = Sunday ... 7 = Saturday, so DAYS[day_of_week - 1] is the label.
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const

export type Difficulty = (typeof DIFFICULTY)[number]
export type Muscle = (typeof MUSCLES)[number]
export type Category = (typeof CATEGORY)[number]
export type Day = (typeof DAYS)[number]

// ─────────────────────────────────────────────────────────────
// Domain models (what the screens work with)
// ─────────────────────────────────────────────────────────────
export interface Plan {
  id: number
  title: string
  creator: string
  difficulty: Difficulty
  duration_weeks: number
  is_public: boolean
  created_at: string
  category: Category
}

export interface SavedPlan {
  planId: number
  creator: string
  title: string
  difficulty: Difficulty
  duration_weeks: number
  created_at: string
  category: Category
}

// One exercise slot of a plan, joined with its exercise details.
// `id` is the plan_exercises row id (not the exercises id).
export interface Exercise {
  id: number
  name: string
  primary_muscle_group: Muscle,
  equipment: string,
  sets: number
  reps: number
  rest: number
  day: number
}

export interface Equipment {
  id: number,
  name: string
}

export interface User {
  username: string
  created_at: string
}

// ─────────────────────────────────────────────────────────────
// Table rows (exact columns of public.plan_exercises)
// ─────────────────────────────────────────────────────────────
export interface PlanExercise {
  id: number
  plan_id: number
  exercise_id: number,
  equipment_id: number,
  day_of_week: number
  sort_order: number
  sets: number
  reps: number
  rest: number
}

// ─────────────────────────────────────────────────────────────
// Query shapes (what Supabase returns for the nested selects)
// ─────────────────────────────────────────────────────────────
export interface PlanRow extends Omit<Plan, 'creator'> {
  users: { username: string }
}

export interface SavedPlanRow {
  plans: Omit<PlanRow, 'is_public'>
}

export interface PlanExerciseRow extends Pick<PlanExercise, 'id' | 'day_of_week' | 'sets' | 'reps' | 'rest'> {
  exercises: { name: string; primary_muscle_group: Muscle },
  equipments: { name: string }
}

// ─────────────────────────────────────────────────────────────
// Insert payloads
// ─────────────────────────────────────────────────────────────

// creator_id is not part of the payload: the column defaults to auth.uid()
// and the RLS insert policy checks it, so the client can't spoof an owner.
export interface NewPlan {
  title: string
  duration_weeks: number
  difficulty: Difficulty
  category: Category
  is_public: boolean
}

// id and plan_id are assigned on insert, sort_order from list position.
export interface NewPlanExercise {
  exercise_id: number
  equipment_id: number
  day_of_week: number
  sets: number
  reps: number
  rest: number
}

// An exercise sitting in the "create plan" list before it is saved.
// `exerciseName` and `equipmentName` is only for display and is never sent to the database.
export interface DraftPlanExercise extends NewPlanExercise {
  name: string,
  equipment: string,
}

// ─────────────────────────────────────────────────────────────
// Results of write operations
// ─────────────────────────────────────────────────────────────
export interface ActionError {
  message: string
  code?: string
}

export type ActionResult<T> =
  | { data: T; error: null }
  | { data: null; error: ActionError }