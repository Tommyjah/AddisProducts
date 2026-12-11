-- ============================================================================
-- Migration 003: Enable RLS on users table & reconcile duplicate users/profiles
-- ============================================================================
-- This migration:
-- 1. Enables RLS on public.users with strict policies
-- 2. Migrates any data from profiles table to users table
-- 3. Drops the redundant profiles table and its policies
-- 4. Updates foreign key references from profiles to users
-- ============================================================================

-- ----------------------------------------------------------------------------
-- PHASE 1: Enable RLS on public.users with strict policies
-- ----------------------------------------------------------------------------

-- First, ensure RLS is enabled (it was disabled in migration 001)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Drop any existing policies on users (clean slate)
DROP POLICY IF EXISTS "users_select_self" ON public.users;
DROP POLICY IF EXISTS "users_select_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_self" ON public.users;
DROP POLICY IF EXISTS "users_update_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_self" ON public.users;
DROP POLICY IF EXISTS "users_delete_self" ON public.users;
DROP POLICY IF EXISTS "users_delete_admin" ON public.users;

-- Self-read: users can only see their own row
CREATE POLICY "users_select_self" ON public.users
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

-- Admin read: admins can see all users
CREATE POLICY "users_select_admin" ON public.users
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Self-update: users can update their own profile
CREATE POLICY "users_update_self" ON public.users
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Admin update: admins can update any user
CREATE POLICY "users_update_admin" ON public.users
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

-- Self-insert: users can create their own profile (via handle_new_user trigger)
CREATE POLICY "users_insert_self" ON public.users
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Self-delete: users can delete their own account
CREATE POLICY "users_delete_self" ON public.users
  FOR DELETE TO authenticated
  USING (auth.uid() = id);

-- Admin delete: admins can delete any user
CREATE POLICY "users_delete_admin" ON public.users
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

-- ----------------------------------------------------------------------------
-- PHASE 2: Migrate data from profiles table to users table
-- ----------------------------------------------------------------------------

-- First, ensure users table has all columns that profiles has
-- Add missing columns to users if they don't exist
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS github_username text,
  ADD COLUMN IF NOT EXISTS twitter_username text,
  ADD COLUMN IF NOT EXISTS linkedin_url text,
  ADD COLUMN IF NOT EXISTS website_url text;

-- Migrate data from profiles to users (only for users not already in users table)
-- profiles.id references auth.users(id), same as users.id
INSERT INTO public.users (id, full_name, email, role, bio, avatar_url, github_username, twitter_username, website_url, created_at, updated_at)
SELECT
  p.id,
  p.full_name,
  p.email,
  COALESCE(p.role, 'regular'),
  p.bio,
  p.avatar_url,
  p.github_username,
  p.twitter_username,
  p.website_url,
  p.created_at,
  p.updated_at
FROM public.profiles p
LEFT JOIN public.users u ON u.id = p.id
WHERE u.id IS NULL
ON CONFLICT (id) DO UPDATE SET
  full_name = COALESCE(NULLIF(public.users.full_name, ''), EXCLUDED.full_name),
  email = COALESCE(EXCLUDED.email, public.users.email),
  bio = COALESCE(NULLIF(public.users.bio, ''), EXCLUDED.bio),
  avatar_url = COALESCE(NULLIF(public.users.avatar_url, ''), EXCLUDED.avatar_url),
  github_username = COALESCE(NULLIF(public.users.github_username, ''), EXCLUDED.github_username),
  twitter_username = COALESCE(NULLIF(public.users.twitter_username, ''), EXCLUDED.twitter_username),
  website_url = COALESCE(NULLIF(public.users.website_url, ''), EXCLUDED.website_url),
  updated_at = now();

-- ----------------------------------------------------------------------------
-- PHASE 3: Update foreign key references from profiles to users
-- ----------------------------------------------------------------------------

-- Check if user_projects table exists and references profiles
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.table_constraints
    WHERE constraint_name = 'user_projects_user_id_fkey'
    AND table_name = 'user_projects'
  ) THEN
    -- Drop the old FK to profiles
    ALTER TABLE public.user_projects DROP CONSTRAINT user_projects_user_id_fkey;
    
    -- Add new FK to users
    ALTER TABLE public.user_projects
      ADD CONSTRAINT user_projects_user_id_fkey
      FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- PHASE 4: Drop profiles table and its policies
-- ----------------------------------------------------------------------------

-- Drop policies on profiles
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
DROP POLICY IF EXISTS "Public can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own projects" ON public.user_projects;
DROP POLICY IF EXISTS "Users can insert own projects" ON public.user_projects;
DROP POLICY IF EXISTS "Users can update own projects" ON public.user_projects;
DROP POLICY IF EXISTS "Users can delete own projects" ON public.user_projects;
DROP POLICY IF EXISTS "Public can view projects" ON public.user_projects;

-- Disable RLS on profiles before dropping
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Drop profiles table
DROP TABLE IF EXISTS public.profiles CASCADE;

-- ----------------------------------------------------------------------------
-- PHASE 5: Recreate user_projects policies to reference users table
-- ----------------------------------------------------------------------------

-- Re-enable RLS on user_projects
ALTER TABLE public.user_projects ENABLE ROW LEVEL SECURITY;

-- Users can view their own projects
CREATE POLICY "user_projects_select_own" ON public.user_projects
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Public can view all projects
CREATE POLICY "user_projects_select_public" ON public.user_projects
  FOR SELECT TO anon
  USING (true);

-- Users can insert their own projects
CREATE POLICY "user_projects_insert_own" ON public.user_projects
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can update their own projects
CREATE POLICY "user_projects_update_own" ON public.user_projects
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Users can delete their own projects
CREATE POLICY "user_projects_delete_own" ON public.user_projects
  FOR DELETE TO authenticated
  USING (user_id = auth.uid());

-- Admin can manage all projects
CREATE POLICY "user_projects_admin_all" ON public.user_projects
  FOR ALL TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin'
  ));

-- ----------------------------------------------------------------------------
-- PHASE 6: Ensure handle_new_user trigger works with RLS enabled
-- ----------------------------------------------------------------------------

-- The trigger function runs with SECURITY DEFINER, so it bypasses RLS
-- But we need to ensure the INSERT policy allows it
-- The users_insert_self policy allows INSERT when auth.uid() = id
-- The trigger runs AFTER INSERT ON auth.users, so auth.uid() is the new user
-- This should work correctly with the policy above.

-- Verify the trigger exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    RAISE NOTICE 'Trigger on_auth_user_created does not exist, creating...';
    -- Recreate from migration 001
    CREATE OR REPLACE FUNCTION public.handle_new_user()
    RETURNS TRIGGER AS $$
    BEGIN
      INSERT INTO public.users (id, full_name, email, role, bio, avatar_url, created_at)
      VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data ->> 'full_name', 'User'),
        NEW.email,
        'regular',
        '',
        COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', ''),
        now()
      )
      ON CONFLICT (id) DO UPDATE
        SET full_name = EXCLUDED.full_name,
            email = EXCLUDED.email;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql SECURITY DEFINER;

    CREATE TRIGGER on_auth_user_created
      AFTER INSERT ON auth.users
      FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- PHASE 7: Backfill any auth users missing from users table
-- ----------------------------------------------------------------------------

INSERT INTO public.users (id, full_name, email, role, bio, avatar_url, created_at)
SELECT
  auth_user.id,
  COALESCE(auth_user.raw_user_meta_data ->> 'full_name', 'User'),
  auth_user.email,
  'regular',
  '',
  COALESCE(auth_user.raw_user_meta_data ->> 'avatar_url', ''),
  now()
FROM auth.users AS auth_user
LEFT JOIN public.users u ON u.id = auth_user.id
WHERE u.id IS NULL
ON CONFLICT (id) DO NOTHING;

-- Ensure all users have valid role
UPDATE public.users SET role = 'regular' WHERE role IS NULL OR role NOT IN ('regular', 'government', 'admin');