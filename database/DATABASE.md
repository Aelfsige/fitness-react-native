# Database Documentation + Supabase Integration

## Table `users`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `uuid` | Primary |
| `username` | `text` |  |
| `created_at` | `timestamptz` |  |

## Table `plans`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `creator_id` | `uuid` |  |
| `title` | `text` |  |
| `duration_weeks` | `int8` |  |
| `difficulty` | `difficulty` |  |
| `is_public` | `bool` |  |
| `created_at` | `date` |  |
| `category` | `category` |  |

## Table `exercises`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `name` | `text` |  |
| `primary_muscle_group` | `muscles` |  |

## Table `equipments`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `name` | `text` |  |

## Table `plan_exercises`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `plan_id` | `int8` |  |
| `exercise_id` | `int8` |  |
| `day_of_week` | `int2` |  |
| `sort_order` | `int2` |  |
| `sets` | `int2` |  |
| `reps` | `int2` |  |
| `rest` | `int4` |  Nullable |
| `equipment_id` | `int8` |  |

## Table `workout_logs`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `user_id` | `uuid` |  |
| `plan_exercise_id` | `int8` |  |
| `subtitute_equipment_id` | `int8` |  Nullable |
| `logged_at` | `date` |  |
| `total_sets_done` | `int8` |  |
| `total_reps_done` | `int8` |  |

## Table `user_body_metrics`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `user_id` | `uuid` | Primary |
| `height_cm` | `float8` |  Nullable |
| `weight_kg` | `float8` |  Nullable |

## Table `saved_plans`

### Columns

| Name | Type | Constraints |
|------|------|-------------|
| `id` | `int8` | Primary Identity |
| `user_id` | `uuid` |  |
| `plan_id` | `int8` |  |

## Custom Types / Enums

### `difficulty`

`EASY` | `MEDIUM` | `HARD`

### `muscles`

`Chest` | `Back` | `Shoulders` | `Biceps` | `Triceps` | `Quads` | `Hamstrings` | `Glutes` | `Calves` | `Abs` | `Full Body`

### `category`

`Strength` | `Hypertrophy` | `Fat Loss` | `Endurance` | `General Fitness`

## RLS Policies

### `exercises`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can view exercises` | SELECT | public | PERMISSIVE | `true` | — |

### `plans`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can insert their plans` | INSERT | public | PERMISSIVE | — | `(( SELECT auth.uid() AS uid) = creator_id)` |
| `Users can view public plans and their own plans` | SELECT | authenticated | PERMISSIVE | `((is_public = true) OR (( SELECT auth.uid() AS uid) = creator_id))` | — |
| `Users can delete their plans` | DELETE | public | PERMISSIVE | `(( SELECT auth.uid() AS uid) = creator_id)` | — |

### `users`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can see other users` | SELECT | public | PERMISSIVE | `true` | — |
| `Users can insert their own profile` | INSERT | public | PERMISSIVE | — | `(( SELECT auth.uid() AS uid) = id)` |

### `workout_logs`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can insert their own logs` | INSERT | public | PERMISSIVE | — | `(( SELECT auth.uid() AS uid) = user_id)` |
| `Users can view their own logs` | SELECT | authenticated | PERMISSIVE | `(( SELECT auth.uid() AS uid) = user_id)` | — |
| `Users can delete their own logs` | DELETE | public | PERMISSIVE | `(( SELECT auth.uid() AS uid) = user_id)` | — |

### `equipments`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can view equipments` | SELECT | public | PERMISSIVE | `true` | — |

### `plan_exercises`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can view plan_exercises` | SELECT | public | PERMISSIVE | `(EXISTS ( SELECT 1    FROM plans p   WHERE ((p.id = plan_exercises.plan_id) AND ((p.is_public = true) OR (p.creator_id = ( SELECT auth.uid() AS uid))))))` | — |
| `Users can insert to plan_exercises` | INSERT | public | PERMISSIVE | — | `(EXISTS ( SELECT 1    FROM plans p   WHERE ((p.id = plan_exercises.plan_id) AND (p.creator_id = ( SELECT auth.uid() AS uid)))))` |

### `user_body_metrics`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can view their own metrics` | SELECT | authenticated | PERMISSIVE | `(( SELECT auth.uid() AS uid) = user_id)` | — |
| `Users can insert their own metrics` | INSERT | public | PERMISSIVE | — | `(( SELECT auth.uid() AS uid) = user_id)` |

### `saved_plans`

| Policy | Command | Roles | Action | USING | WITH CHECK |
|--------|---------|-------|--------|-------|------------|
| `Users can view their saved plans` | SELECT | authenticated | PERMISSIVE | `(( SELECT auth.uid() AS uid) = user_id)` | — |
| `Users can insert their own saved plan` | INSERT | public | PERMISSIVE | — | `(( SELECT auth.uid() AS uid) = user_id)` |
| `Users can delete their own saved plans` | DELETE | public | PERMISSIVE | `(( SELECT auth.uid() AS uid) = user_id)` | — |

## SQL CREATE Statements

```
-- WARNING: This schema is for context only and is not meant to be run.
-- Table order and constraints may not be valid for execution.

CREATE TABLE public.users (
  id uuid NOT NULL,
  username text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT users_pkey PRIMARY KEY (id),
  CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id)
);
CREATE TABLE public.plans (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  creator_id uuid NOT NULL DEFAULT auth.uid(),
  title text NOT NULL,
  duration_weeks bigint NOT NULL CHECK (duration_weeks > 0),
  difficulty USER-DEFINED NOT NULL,
  is_public boolean NOT NULL DEFAULT false,
  created_at date NOT NULL DEFAULT now(),
  category USER-DEFINED NOT NULL DEFAULT 'Strength'::category,
  CONSTRAINT plans_pkey PRIMARY KEY (id),
  CONSTRAINT plans_creator_id_fkey FOREIGN KEY (creator_id) REFERENCES public.users(id)
);
CREATE TABLE public.exercises (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text NOT NULL,
  primary_muscle_group USER-DEFINED NOT NULL,
  CONSTRAINT exercises_pkey PRIMARY KEY (id)
);
CREATE TABLE public.equipments (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  name text NOT NULL,
  CONSTRAINT equipments_pkey PRIMARY KEY (id)
);
CREATE TABLE public.plan_exercises (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  plan_id bigint NOT NULL,
  exercise_id bigint NOT NULL,
  day_of_week smallint NOT NULL CHECK (day_of_week >= 1 AND day_of_week <= 7),
  sort_order smallint NOT NULL,
  sets smallint NOT NULL CHECK (sets > 0),
  reps smallint NOT NULL CHECK (reps > 0),
  rest integer DEFAULT 60,
  equipment_id bigint NOT NULL,
  CONSTRAINT plan_exercises_pkey PRIMARY KEY (id),
  CONSTRAINT plan_exercises_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id),
  CONSTRAINT plan_exercises_exercise_id_fkey FOREIGN KEY (exercise_id) REFERENCES public.exercises(id),
  CONSTRAINT plan_exercises_equipment_id_fkey FOREIGN KEY (equipment_id) REFERENCES public.equipments(id)
);
CREATE TABLE public.workout_logs (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  plan_exercise_id bigint NOT NULL,
  subtitute_equipment_id bigint,
  logged_at date NOT NULL DEFAULT now(),
  total_sets_done bigint NOT NULL,
  total_reps_done bigint NOT NULL,
  CONSTRAINT workout_logs_pkey PRIMARY KEY (id),
  CONSTRAINT workout_logs_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT workout_logs_plan_exercise_id_fkey FOREIGN KEY (plan_exercise_id) REFERENCES public.plan_exercises(id),
  CONSTRAINT workout_logs_subtitute_equipment_id_fkey FOREIGN KEY (subtitute_equipment_id) REFERENCES public.equipments(id)
);
CREATE TABLE public.user_body_metrics (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  height_cm double precision,
  weight_kg double precision,
  CONSTRAINT user_body_metrics_pkey PRIMARY KEY (user_id),
  CONSTRAINT user_body_metrics_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id)
);
CREATE TABLE public.saved_plans (
  id bigint GENERATED ALWAYS AS IDENTITY NOT NULL,
  user_id uuid NOT NULL DEFAULT auth.uid(),
  plan_id bigint NOT NULL,
  CONSTRAINT saved_plans_pkey PRIMARY KEY (id),
  CONSTRAINT saved_plans_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.users(id),
  CONSTRAINT saved_plans_plan_id_fkey FOREIGN KEY (plan_id) REFERENCES public.plans(id)
);
```

