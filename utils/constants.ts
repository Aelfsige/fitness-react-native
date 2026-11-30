// Enums
export const DIFFICULTY = ['EASY', 'MEDIUM', 'HARD'] as const
export const MUSCLES = [
  'Chest', 'Back', 'Shoulders', 'Biceps', 'Triceps',
  'Quads', 'Hamstrings', 'Glutes', 'Calves', 'Abs', 'Full Body',
] as const
export const CATEGORY = ['Strength', 'Hypertrophy', 'Fat Loss', 'Endurance', 'General Fitness'] as const
export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// Types
export type Difficulty = (typeof DIFFICULTY)[number]
export type Muscle = (typeof MUSCLES)[number]
export type Category = (typeof CATEGORY)[number]
export type Day = (typeof DAYS)[number]

export type NewPlan = Omit<Plan, 'id' | 'created_at' | 'creator'> & {
  creator_id: string
}

export type NewExercise = Omit<Exercise, 'primary_muscle_group'>

// Interface
export interface Plan {
  id: string,
  title: string,
  creator: string
  difficulty: Difficulty,
  duration_weeks: number,
  is_public: boolean,
  created_at: string,
  category: Category,
}

export interface PlanRow {
  id: string,
  title: string,
  difficulty: Difficulty,
  duration_weeks: number,
  is_public: boolean,
  created_at: string,
  category: Category,
  users: {
    username: string,
  }
}

export interface PlanExerciseRow {
  id: string,
  day_of_week: number
  sets: number
  reps: number,
  rest: number
  exercises: { name: string; primary_muscle_group: string }
}

export interface PlanExercise {
  id: string,
  plan_id: string,
  exercise_id: string,
  day_of_week: number
  sort_order: number,
  sets: number
  reps: number,
  rest: number,
}

export interface User {
  username: string,
  created_at: Date
}

export interface SavedPlanRow {
  plans: {
    id: string,
    users: { username: string }
    title: string,
    difficulty: Difficulty,
    duration_weeks: number,
    created_at: string,
    category: Category,
  },
}

export interface SavedPlan {
  planId: string,
  creator: string,
  title: string,
  difficulty: Difficulty,
  duration_weeks: number,
  created_at: string,
  category: Category,
}

export interface ExerciseRow {
  id: string,
  sets: string,
  reps: string,
  rest: string,
  day: string,
  exercises: { name: string, primary_muscle_group: string, }
}

export interface Exercise {
  id: string,
  name: string,
  primary_muscle_group: string,
  sets: number,
  reps: number,
  rest: number,
  day: number
}
