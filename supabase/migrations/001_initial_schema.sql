-- ==========================================
-- PROFILES (extends auth.users)
-- ==========================================

CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  problems_solved INT DEFAULT 0,
  total_submissions INT DEFAULT 0,
  current_streak INT DEFAULT 0,
  longest_streak INT DEFAULT 0,
  last_solved_at TIMESTAMPTZ
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users update own" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users insert own" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  base_username TEXT;
  final_username TEXT;
BEGIN
  base_username := COALESCE(
    NEW.raw_user_meta_data->>'user_name',
    NEW.raw_user_meta_data->>'name',
    split_part(NEW.email, '@', 1)
  );
  final_username := base_username;

  -- If username already taken, append a random suffix
  WHILE EXISTS (SELECT 1 FROM profiles WHERE username = final_username) LOOP
    final_username := base_username || '_' || floor(random() * 10000)::int::text;
  END LOOP;

  INSERT INTO profiles (id, username, display_name, avatar_url)
  VALUES (
    NEW.id,
    final_username,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', NULL)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ==========================================
-- SOLUTIONS
-- ==========================================

CREATE TABLE solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  code TEXT NOT NULL,
  language TEXT NOT NULL CHECK (language IN ('javascript', 'typescript')),
  status TEXT NOT NULL CHECK (status IN ('attempted', 'completed')),
  passed_tests INT DEFAULT 0,
  total_tests INT DEFAULT 0,
  execution_time_ms REAL,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  is_latest BOOLEAN DEFAULT TRUE
);

CREATE INDEX idx_solutions_user_problem ON solutions(user_id, problem_id);
CREATE INDEX idx_solutions_latest ON solutions(user_id, problem_id) WHERE is_latest = TRUE;

ALTER TABLE solutions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own solutions" ON solutions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own" ON solutions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own" ON solutions FOR UPDATE USING (auth.uid() = user_id);

-- ==========================================
-- USER PROGRESS
-- ==========================================

CREATE TABLE user_progress (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  problem_id TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('not_started', 'attempted', 'completed')),
  attempts INT DEFAULT 0,
  first_solved_at TIMESTAMPTZ,
  last_attempted_at TIMESTAMPTZ DEFAULT now(),
  best_time_ms REAL,
  PRIMARY KEY (user_id, problem_id)
);

ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own progress" ON user_progress FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own" ON user_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own" ON user_progress FOR UPDATE USING (auth.uid() = user_id);

-- ==========================================
-- DAILY ACTIVITY (streak tracking)
-- ==========================================

CREATE TABLE daily_activity (
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL DEFAULT CURRENT_DATE,
  problems_attempted INT DEFAULT 0,
  problems_solved INT DEFAULT 0,
  PRIMARY KEY (user_id, activity_date)
);

ALTER TABLE daily_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own activity" ON daily_activity FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users insert own" ON daily_activity FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own" ON daily_activity FOR UPDATE USING (auth.uid() = user_id);
